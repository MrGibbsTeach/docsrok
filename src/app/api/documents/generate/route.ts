import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { generateMarkdown } from '@/lib/documents/claude'
import { splitOwnerNotes, withOutputRules } from '@/lib/documents/output-rules'
import { getDepositRule, RULES_CHECKED } from '@/lib/deposit-rules'
import {
  buildSopPrompt,
  buildSubcontractorPackPrompt,
  buildQuoteTemplatePrompt,
  buildBusinessPolicyPrompt,
} from '@/lib/documents/prompts'
import { PROCESS_TYPES, POLICY_TYPES, FREE_SOP_KEY } from '@/lib/types'
import { track } from '@/lib/analytics/track'

// The full starter suite is ~24 documents. Give the function room to finish;
// Vercel silently caps this to the plan maximum if it is lower.
export const maxDuration = 300

// Firing all ~24 prompts at once reliably triggered 529 Overloaded responses.
// A modest cap plus backoff is far more likely to complete than a burst.
const CONCURRENCY = 8
// A generation run holds a per-business lock for at most this long. Comfortably
// above maxDuration, so a crashed run never blocks the user for good.
const LOCK_TTL_MS = 6 * 60 * 1000
// Free accounts keep two documents. This caps how many times they can be
// regenerated (every attempt costs an API call): 2 originals plus 6 redos.
const FREE_MAX_DOCUMENT_ROWS = 8

// Stop starting new documents after this long. The function is killed at
// maxDuration, and one document can take over a minute, so this leaves time for
// the ones in flight to finish. Whatever is left is picked up by the next call.
const START_BUDGET_MS = 140_000
// Last moment to give up on a Claude call and still save, log and unlock.
const CALL_DEADLINE_MS = 285_000

/** Promise.allSettled semantics, but with a cap on how many run at once. */
async function settleWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<PromiseSettledResult<R>[]> {
  const results = new Array<PromiseSettledResult<R>>(items.length)
  let cursor = 0

  async function worker(): Promise<void> {
    for (;;) {
      const i = cursor++
      if (i >= items.length) return
      try {
        results[i] = { status: 'fulfilled', value: await fn(items[i], i) }
      } catch (reason) {
        results[i] = { status: 'rejected', reason }
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker())
  )
  return results
}

type Task = {
  type: string
  title: string
  prompt: string
  activityKey?: string
}

async function writeDocument(
  task: Task,
  business: { state: string; industry_type: string },
  deadline: number
) {
  const prompt = withOutputRules(task.prompt, {
    type: task.type,
    activityKey: task.activityKey,
    industryType: business.industry_type,
    deposit: getDepositRule(business.state),
    checked: RULES_CHECKED,
  })
  const { markdown, notes } = splitOwnerNotes(await generateMarkdown(prompt, { deadline }))
  if (!markdown) throw new Error('Claude returned notes but no document')
  return { markdown, owner_notes: notes, generated_at: new Date().toISOString() }
}

export async function POST(request: Request) {
  // Hoisted so the outer catch can still attribute a failure to a user and a
  // stage even if the exception happened before those were locally in scope.
  // Every exit path from this handler — success, a handled error return, or
  // an unhandled throw — now fires exactly one generation_completed or
  // generation_failed event. Previously several paths (single-document
  // generate/regenerate, the full-batch insert failing, and anything caught
  // by the outer try/catch) fired nothing at all.
  let userId: string | null = null
  let stage = 'unknown'
  let releaseLock: (() => Promise<unknown>) | null = null
  const startedAt = Date.now()

  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    userId = user.id

    // Signed-in users have no database write access to documents or businesses:
    // the paywall is only enforceable if every write goes through this route.
    // The service-role client skips RLS, so each write below is scoped to this
    // user explicitly.
    const admin = createAdminClient()

    // Parse optional body — supports targeted single-doc generation
    // activityKey doubles as: SOP process key, quote job-type key, or policy type key,
    // depending on docType. subcontractor_pack has no sub-key.
    let body: { activityKey?: string; docType?: string } = {}
    try {
      body = await request.json()
    } catch {
      // No body — full initial generation
    }

    const { activityKey, docType } = body
    stage = docType ? `single:${docType}` : 'full'

    // Fetch the business for this user
    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (bizError || !business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    // One generation run per business at a time. The existing-document check
    // below runs before ~30-60s of Claude calls, so two overlapping requests
    // (onboarding's fire-and-forget call plus a dashboard button press, a
    // retry, two tabs) both saw "no documents yet" and both generated the full
    // set: double the Anthropic spend and duplicate is_current rows (5 Oct).
    // This UPDATE is a single atomic statement; a concurrent second request
    // blocks on the row lock, re-evaluates the WHERE, and matches nothing.
    const lockCutoff = new Date(Date.now() - LOCK_TTL_MS).toISOString()
    const { data: claimed, error: lockError } = await admin
      .from('businesses')
      .update({ generation_started_at: new Date().toISOString() })
      .eq('id', business.id)
      .or(`generation_started_at.is.null,generation_started_at.lt."${lockCutoff}"`)
      .select('id')

    if (lockError) {
      throw new Error(`Could not take generation lock: ${lockError.message}`)
    }
    if (!claimed || claimed.length === 0) {
      // 2xx so the dashboard button treats it as success and just refreshes.
      return NextResponse.json(
        { message: 'Generation already in progress' },
        { status: 202 }
      )
    }
    releaseLock = async () =>
      admin
        .from('businesses')
        .update({ generation_started_at: null })
        .eq('id', business.id)

    // PIVOT (7 Sept 2026): free tier is permanent (no trial expiry) but limited
    // to 2 documents. status='active' is what "paid" means everywhere — set by
    // the Stripe webhook once the $149 one-time bundle is purchased.
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('status')
      .eq('user_id', user.id)
      .single()
    const isPaid = subscription?.status === 'active'

    // ── Single document generation (Add / Regenerate from dashboard) ────
    if (docType) {
      // Free-tier users may regenerate a document they already have, but may
      // not use this endpoint to generate a document they haven't unlocked.
      if (!isPaid) {
        let existingDocQuery = supabase
          .from('documents')
          .select('id')
          .eq('user_id', user.id)
          .eq('type', docType)
          .eq('is_current', true)
        if (activityKey) {
          existingDocQuery = existingDocQuery.eq('activity_key', activityKey)
        }
        const { data: existingDoc } = await existingDocQuery.maybeSingle()

        const { count } = await supabase
          .from('documents')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
        if (existingDoc && (count ?? 0) >= FREE_MAX_DOCUMENT_ROWS) {
          return NextResponse.json(
            { error: 'You have used the free regenerations. $149 one-time unlocks the full set.' },
            { status: 402 }
          )
        }

        if (!existingDoc) {
          return NextResponse.json(
            { error: 'Upgrade to unlock this document — $149 one-time gets you the full set.' },
            { status: 402 }
          )
        }
      }

      // The key ends up inside the prompt, so accept only ones the app offers.
      const knownKeys: Record<string, string[]> = {
        sop: PROCESS_TYPES.map((p) => p.key),
        quote_template: [...(business.work_activities as string[]), 'general_services'],
        business_policy: POLICY_TYPES.map((p) => p.key),
      }
      if (activityKey && knownKeys[docType] && !knownKeys[docType].includes(activityKey)) {
        return NextResponse.json({ error: 'Unknown document' }, { status: 400 })
      }

      let task: Task

      if (docType === 'sop') {
        if (!activityKey) {
          return NextResponse.json({ error: 'activityKey (process type) required for sop' }, { status: 400 })
        }
        task = {
          type: 'sop',
          title: `SOP — ${activityKey.replace(/_/g, ' ')} — ${business.name}`,
          prompt: buildSopPrompt(business, activityKey),
          activityKey,
        }
      } else if (docType === 'quote_template') {
        if (!activityKey) {
          return NextResponse.json({ error: 'activityKey (job type) required for quote_template' }, { status: 400 })
        }
        task = {
          type: 'quote_template',
          title: `Quote Template — ${activityKey.replace(/_/g, ' ')} — ${business.name}`,
          prompt: buildQuoteTemplatePrompt(business, activityKey),
          activityKey,
        }
      } else if (docType === 'business_policy') {
        if (!activityKey) {
          return NextResponse.json({ error: 'activityKey (policy type) required for business_policy' }, { status: 400 })
        }
        task = {
          type: 'business_policy',
          title: `${activityKey.replace(/_/g, ' ')} — ${business.name}`,
          prompt: buildBusinessPolicyPrompt(business, activityKey),
          activityKey,
        }
      } else if (docType === 'subcontractor_pack') {
        task = {
          type: 'subcontractor_pack',
          title: `Subcontractor & New-Hire Welcome Pack — ${business.name}`,
          prompt: buildSubcontractorPackPrompt(business),
        }
      } else {
        return NextResponse.json({ error: 'Unknown document type' }, { status: 400 })
      }

      const content = await writeDocument(task, business, startedAt + CALL_DEADLINE_MS)

      // Retire the old version only once the new text exists, so a failed
      // generation never takes away the document the user already had.
      let retire = admin
        .from('documents')
        .update({ is_current: false })
        .eq('user_id', user.id)
        .eq('type', task.type)
        .eq('is_current', true)
      if (task.activityKey) retire = retire.eq('activity_key', task.activityKey)
      const { data: retired, error: retireError } = await retire.select('id')
      if (retireError) throw new Error(`Could not replace document: ${retireError.message}`)

      const { error: insertError } = await admin.from('documents').insert({
        business_id: business.id,
        user_id: user.id,
        type: task.type,
        title: task.title,
        content,
        activity_key: task.activityKey ?? null,
        state: business.state,
        regulatory_citation: '',
        is_current: true,
        version: 1,
      })

      if (insertError) {
        if (retired?.length) {
          await admin
            .from('documents')
            .update({ is_current: true })
            .in('id', retired.map((d) => d.id))
        }
        await track('generation_failed', user.id, { detail: insertError.message, stage })
        return NextResponse.json({ error: insertError.message }, { status: 500 })
      }

      await track('generation_completed', user.id, {
        generated: 1,
        failed: 0,
        tier: isPaid ? 'paid' : 'free',
        docType,
      })

      return NextResponse.json({ success: true, generated: 1, failed: 0 })
    }

    // ── Full initial generation ───────────────────────────────────────────
    // Fetch what already exists so this can also be called again after
    // payment to generate the remainder — not just once on a blank slate.
    const { data: existingDocs } = await supabase
      .from('documents')
      .select('type, activity_key')
      .eq('user_id', user.id)
      .eq('is_current', true)

    const existingKeys = new Set(
      (existingDocs ?? []).map((d) => `${d.type}::${d.activity_key ?? ''}`)
    )

    // Build task list — the full starter suite:
    // 8 core-process SOPs + 1 subcontractor pack + 1 quote template per selected
    // service + 5 business policies. Every new business gets the same starter set;
    // services_offered (stored as work_activities) personalises quote templates.
    const servicesOffered = (business.work_activities as string[]).length > 0
      ? (business.work_activities as string[])
      : ['general_services']

    const tasks: Task[] = [
      ...PROCESS_TYPES.map(({ key }) => ({
        type: 'sop',
        title: `SOP — ${key.replace(/_/g, ' ')} — ${business.name}`,
        prompt: buildSopPrompt(business, key),
        activityKey: key,
      })),
      {
        type: 'subcontractor_pack',
        title: `Subcontractor & New-Hire Welcome Pack — ${business.name}`,
        prompt: buildSubcontractorPackPrompt(business),
      },
      ...servicesOffered.map((jobType) => ({
        type: 'quote_template',
        title: `Quote Template — ${jobType.replace(/_/g, ' ')} — ${business.name}`,
        prompt: buildQuoteTemplatePrompt(business, jobType),
        activityKey: jobType,
      })),
      ...POLICY_TYPES.map(({ key }) => ({
        type: 'business_policy',
        title: `${key.replace(/_/g, ' ')} — ${business.name}`,
        prompt: buildBusinessPolicyPrompt(business, key),
        activityKey: key,
      })),
    ]

    // Free tier gets exactly one SOP and one quote template — the same two
    // every time, regardless of how many times this endpoint is called before
    // payment. Paid accounts get everything not already generated (which, on
    // the first paid call, is "everything except the free two").
    const notYetGenerated = tasks.filter(
      (t) => !existingKeys.has(`${t.type}::${t.activityKey ?? ''}`)
    )

    if (notYetGenerated.length === 0) {
      return NextResponse.json({ message: 'Documents already generated' })
    }

    let tasksToRun: Task[]
    if (isPaid) {
      tasksToRun = notYetGenerated
    } else {
      // Whichever of the two free documents is still missing. Checking for "any
      // document at all" left an account stuck on one if the other had failed.
      const hasQuote = [...existingKeys].some((k) => k.startsWith('quote_template::'))
      const freeSop = notYetGenerated.find((t) => t.type === 'sop' && t.activityKey === FREE_SOP_KEY)
      const freeQuote = hasQuote ? undefined : notYetGenerated.find((t) => t.type === 'quote_template')
      tasksToRun = [freeSop, freeQuote].filter((t): t is Task => t !== undefined)
      if (tasksToRun.length === 0) {
        return NextResponse.json({
          message: 'Free plan documents already generated. Upgrade for the full set.',
        })
      }
    }

    // Save each document as soon as it is written. Saving only at the end meant
    // a timeout on a paid run of 20+ documents would lose every one of them.
    let notStarted = 0
    const results = await settleWithConcurrency(tasksToRun, CONCURRENCY, async (task) => {
      if (Date.now() - startedAt > START_BUDGET_MS) {
        notStarted++
        return false
      }
      const content = await writeDocument(task, business, startedAt + CALL_DEADLINE_MS)
      const { error: insertError } = await admin.from('documents').insert({
        business_id: business.id,
        user_id: user.id,
        type: task.type,
        title: task.title,
        content,
        activity_key: task.activityKey ?? null,
        state: business.state,
        regulatory_citation: '',
        is_current: true,
        version: 1,
      })
      if (insertError) throw new Error(`Could not save document: ${insertError.message}`)
      return true
    })

    const failures: string[] = []
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        const label = `${tasksToRun[i].type}${tasksToRun[i].activityKey ? `/${tasksToRun[i].activityKey}` : ''}`
        failures.push(label)
        console.error(`Failed to generate ${label}:`, r.reason)
      }
    })
    const generated = results.filter((r) => r.status === 'fulfilled' && r.value).length

    if (generated === 0) {
      const firstReason = results.find((r) => r.status === 'rejected') as
        | PromiseRejectedResult
        | undefined
      const detail =
        firstReason?.reason instanceof Error
          ? firstReason.reason.message
          : String(firstReason?.reason ?? 'unknown error')
      console.error('All documents failed to generate:', detail)
      await track('generation_failed', user.id, { detail, attempted: tasksToRun.length, stage })
      return NextResponse.json(
        { error: `All documents failed to generate. First error: ${detail}` },
        { status: 500 }
      )
    }

    await track('generation_completed', user.id, {
      generated,
      failed: failures.length,
      not_started: notStarted,
      tier: isPaid ? 'paid' : 'free',
    })

    return NextResponse.json({
      success: true,
      generated,
      failed: failures.length,
      failedDocuments: failures,
      remaining: failures.length + notStarted,
    })
  } catch (err) {
    console.error('Generation error:', err)
    const detail = err instanceof Error ? err.message : 'Unknown error'
    // Catch-all: anything that threw rather than returning a handled error
    // above (a Claude call in the single-doc path, an unexpected Supabase
    // error, etc.) still gets recorded instead of vanishing silently.
    await track('generation_failed', userId, { detail, stage })
    return NextResponse.json({ error: detail }, { status: 500 })
  } finally {
    if (releaseLock) {
      try {
        await releaseLock()
      } catch (err) {
        // The TTL frees it anyway; never let this mask the real response.
        console.error('Failed to release generation lock:', err)
      }
    }
  }
}
