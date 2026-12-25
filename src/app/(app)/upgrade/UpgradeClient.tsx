'use client'

import { useState } from 'react'
import ExitSurvey from '@/components/ExitSurvey'
import type { DocumentType } from '@/lib/types'
import { DOCUMENT_SECTIONS } from '@/lib/documents/sections'

// PIVOT (7 Sept 2026): moved from 3 monthly subscription tiers to a single
// one-time $149 AUD purchase that unlocks the full document set. The free
// plan (2 documents) has no time limit, so there's no urgency messaging here
// — just a clear "here's what you get for $149, once" offer.
const INCLUDED = [
  'All 8 core-process SOPs',
  'Quote/proposal templates for every service you offer',
  'Subcontractor & new-hire welcome pack',
  'All 5 business policy documents',
  'Customised to your trade and state',
  'Word and PDF downloads',
  'Regenerate any document, any time',
  'Yours to keep — no subscription, no lock-in',
]

export default function UpgradeClient({
  businessName,
  locked,
  generatedCount,
}: {
  businessName: string | null
  locked: { group: string; type: DocumentType; items: string[] }[]
  generatedCount: number
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleUpgrade() {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/stripe/create-checkout', { method: 'POST' })
      const data = (await res.json()) as { url?: string; error?: string }

      if (!res.ok || !data.url) {
        setError(data.error ?? 'Something went wrong. Please try again.')
        setLoading(false)
        return
      }

      window.location.href = data.url
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl font-bold text-ink mb-3">Unlock your full document set</h1>
        <p className="text-muted">
          {businessName ? `Built around ${businessName}. ` : ''}One payment. No subscription, no monthly fee, no lock-in.
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg text-center">
          {error}
        </div>
      )}

      <div className="rounded-2xl border-2 border-brand shadow-lg shadow-line p-8">
        <div className="mb-6 text-center">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-5xl font-bold text-ink">$149</span>
            <span className="text-muted text-sm">AUD, one-time</span>
          </div>
          <p className="text-sm text-muted mt-2">Full Access — your complete document set</p>
        </div>

        <ul className="space-y-2.5 mb-8">
          {INCLUDED.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-ink-2">
              <svg
                className="w-4 h-4 text-brand mt-0.5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {f}
            </li>
          ))}
        </ul>

        <p className="mb-6 text-center text-sm text-muted">
          Want to judge the quality first?{' '}
          <a
            href="/samples/landscaping-quote-template"
            target="_blank"
            className="text-brand underline"
          >
            Read a full sample
          </a>
          .
        </p>

        {locked.length > 0 && (
          <div className="mb-8 rounded-xl bg-paper-dim border border-line p-4">
            <p className="text-sm font-semibold text-ink mb-1">
              You have {generatedCount} of your documents. Here is what $149 adds:
            </p>
            <div className="mt-3 space-y-3">
              {locked.map((g) => (
                <div key={g.group}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-1">
                    {g.group} ({g.items.length})
                  </p>
                  <ul className="text-sm text-ink-2 space-y-0.5">
                    {g.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                  <details className="mt-1 text-sm">
                    <summary className="cursor-pointer text-brand hover:underline">
                      What&apos;s inside
                    </summary>
                    <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-ink-2">
                      {DOCUMENT_SECTIONS[g.type].map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleUpgrade}
          disabled={loading}
          className="w-full py-3 rounded-xl font-semibold text-sm bg-brand text-white hover:bg-brand-dark disabled:opacity-50 transition-colors"
        >
          {loading ? 'Redirecting…' : 'Unlock for $149 →'}
        </button>
      </div>

      <ExitSurvey />

      <div className="mt-8 text-center text-sm text-muted">
        <p>$149 AUD is the total you pay. Secure payment via Stripe.</p>
        <p className="mt-1">
          Questions?{' '}
          <a href="mailto:support@docsrok.com" className="text-brand hover:underline">
            support@docsrok.com
          </a>
        </p>
      </div>
    </div>
  )
}
