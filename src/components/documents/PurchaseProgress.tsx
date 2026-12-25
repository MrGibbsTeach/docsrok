'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

const REFRESH_MS = 5000
// Stripe normally confirms within seconds of the redirect.
const CONFIRM_LIMIT_MS = 60_000
// Each run writes as many documents as fit in one request.
const MAX_RUNS = 4
// A run that died keeps its lock for 6 minutes; wait a little longer than that.
const BUSY_RETRY_MS = 15_000
const BUSY_LIMIT = 28

/**
 * Shown when a customer returns from Stripe checkout. Two gaps it covers:
 * the redirect can beat the webhook, which used to show someone who had just
 * paid the "Unlock for $149" offer again; and the documents they paid for were
 * not written until they found and pressed a second button.
 */
export default function PurchaseProgress({
  isPaid,
  done,
  total,
}: {
  isPaid: boolean
  done: number
  total: number
}) {
  const router = useRouter()
  const [slow, setSlow] = useState(false)
  const [failed, setFailed] = useState(false)
  const started = useRef(false)
  const complete = done >= total

  // Pick up the payment, then each document as it is saved.
  useEffect(() => {
    if ((isPaid && complete) || slow || failed) return
    const timer = setInterval(() => router.refresh(), REFRESH_MS)
    return () => clearInterval(timer)
  }, [isPaid, complete, slow, failed, router])

  useEffect(() => {
    if (isPaid) return
    const timer = setTimeout(() => setSlow(true), CONFIRM_LIMIT_MS)
    return () => clearTimeout(timer)
  }, [isPaid])

  async function writeDocuments() {
    setFailed(false)
    try {
      let busy = 0
      for (let run = 0; run < MAX_RUNS; ) {
        const res = await fetch('/api/documents/generate', { method: 'POST' })
        if (res.status === 202) {
          // Another tab or an earlier request is still writing them.
          if (++busy > BUSY_LIMIT) break
          await new Promise((resolve) => setTimeout(resolve, BUSY_RETRY_MS))
          continue
        }
        run++
        if (!res.ok) throw new Error(`Generation failed (${res.status})`)
        const data = (await res.json()) as { remaining?: number }
        router.refresh()
        if (!data.remaining) return
      }
      setFailed(true)
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }

  useEffect(() => {
    if (!isPaid || complete || started.current) return
    started.current = true
    void writeDocuments()
    // Runs once per purchase; the ref guards against repeats.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaid, complete])

  const support = (
    <a href="mailto:support@docsrok.com" className="underline">
      support@docsrok.com
    </a>
  )

  if (!isPaid) {
    return (
      <div role="status" className="bg-gray-50 border border-gray-200 text-gray-700 text-sm px-4 py-3 rounded-lg">
        {slow ? (
          <>
            Your payment has not been confirmed yet. Please don&apos;t pay again. Reload this page in
            a few minutes, or email {support}.
          </>
        ) : (
          'Confirming your payment. This usually takes a few seconds.'
        )}
      </div>
    )
  }

  if (complete) {
    return (
      <div role="status" className="bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-3 rounded-lg">
        Payment confirmed. All {total} of your documents are ready.
      </div>
    )
  }

  if (failed) {
    return (
      <div role="status" className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-lg flex items-center justify-between gap-4">
        <span>
          Payment confirmed. {done} of {total} documents are ready, but we couldn&apos;t finish the
          rest. If it keeps failing, email {support}.
        </span>
        <button
          onClick={() => void writeDocuments()}
          className="shrink-0 bg-orange-600 text-white font-semibold px-4 py-1.5 rounded-lg hover:bg-orange-700"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div role="status" className="bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-3 rounded-lg">
      <p>
        Payment confirmed. Writing your documents: {done} of {total} ready. This takes a few
        minutes, and each one appears below as it is finished.
      </p>
      <div className="mt-2 h-1.5 rounded-full bg-green-200 overflow-hidden">
        <div className="h-full bg-green-600" style={{ width: `${Math.round((done / total) * 100)}%` }} />
      </div>
    </div>
  )
}
