import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendEmail } from '@/lib/email/resend'
import { passwordResetEmail } from '@/lib/email/templates'
import { SITE_URL } from '@/lib/site'

const TEMPLATE = 'password_reset'
const COOLDOWN_MS = 2 * 60 * 1000

/**
 * Send a password reset link through Resend (not Supabase's built-in mailer).
 *
 * Always answers { ok: true } for a well-formed address, so the response does
 * not say whether an account exists.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !email.includes('@')) {
    return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 })
  }

  try {
    const supabase = createAdminClient()

    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle()
    if (!profile) return NextResponse.json({ ok: true })

    // Cooldown: clear an expired claim, then claim. The unique constraint on
    // email_log rejects a second request inside the window. This runs before
    // generateLink so a repeat request cannot invalidate the link already sent.
    await supabase
      .from('email_log')
      .delete()
      .eq('user_id', profile.id)
      .eq('template', TEMPLATE)
      .lt('sent_at', new Date(Date.now() - COOLDOWN_MS).toISOString())

    const { error: claimError } = await supabase
      .from('email_log')
      .insert({ user_id: profile.id, template: TEMPLATE })
    if (claimError) return NextResponse.json({ ok: true })

    const { data, error } = await supabase.auth.admin.generateLink({ type: 'recovery', email })
    let sent = false
    if (error) {
      console.error('reset-request: generateLink failed:', error.message)
    } else {
      // SITE_URL, never the request's Host header.
      const link = `${SITE_URL}/reset-password?token_hash=${encodeURIComponent(data.properties.hashed_token)}`
      const mail = passwordResetEmail({ link })
      sent = await sendEmail({ to: email, subject: mail.subject, html: mail.html })
    }

    if (!sent) {
      await supabase.from('email_log').delete().eq('user_id', profile.id).eq('template', TEMPLATE)
    }
  } catch (err) {
    console.error('reset-request failed:', err)
    return NextResponse.json({ error: 'Something went wrong. Try again shortly.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
