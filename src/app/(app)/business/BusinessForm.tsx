'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ABN_ERROR, isValidAbn } from '@/lib/abn'

type Details = { name: string; abn: string; address: string; contactName: string; contactRole: string }

const FIELDS: { key: keyof Details; label: string; placeholder: string; max: number }[] = [
  { key: 'name', label: 'Business name', placeholder: 'Smith Building & Construction', max: 120 },
  { key: 'abn', label: 'ABN (optional)', placeholder: '12 345 678 901', max: 14 },
  { key: 'address', label: 'Address with suburb and postcode (optional)', placeholder: '123 Main St, Brisbane QLD 4000', max: 200 },
  { key: 'contactName', label: 'Main contact (optional)', placeholder: 'Sam Smith', max: 100 },
  { key: 'contactRole', label: 'Their role (optional)', placeholder: 'Owner', max: 100 },
]

export default function BusinessForm({ initial }: { initial: Details }) {
  const router = useRouter()
  const [details, setDetails] = useState(initial)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState<string | null>(null)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (details.abn.trim() && !isValidAbn(details.abn)) return setError(ABN_ERROR)
    setStatus('saving')
    try {
      const res = await fetch('/api/business', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      })
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error)
      setStatus('saved')
      router.refresh()
    } catch (err) {
      setStatus('idle')
      setError((err instanceof Error && err.message) || "Those details didn't save. Try again.")
    }
  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6">
      {FIELDS.map((f) => (
        <label key={f.key} className="block text-sm font-medium text-ink-2">
          {f.label}
          <input
            type="text"
            required={f.key === 'name'}
            maxLength={f.max}
            value={details[f.key]}
            placeholder={f.placeholder}
            onChange={(e) => {
              setDetails({ ...details, [f.key]: e.target.value })
              setStatus('idle')
            }}
            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-normal text-ink placeholder:text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </label>
      ))}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {status === 'saving' ? 'Saving…' : 'Save details'}
        </button>
        <span role="status" className="text-sm text-ink-2">{status === 'saved' && 'Saved'}</span>
      </div>
    </form>
  )
}
