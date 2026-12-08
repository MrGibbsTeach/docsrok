'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordForm({ tokenHash }: { tokenHash: string }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  // The token works once. Remember it was accepted so a rejected password
  // (too short, same as before) can be retried without a new email.
  const verified = useRef(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const supabase = createClient()

    // Verified on submit, not on page load, so email link scanners that open
    // the URL do not use up the token.
    if (!verified.current) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
      if (error) {
        setError('This reset link has expired or already been used. Request a new one.')
        setLoading(false)
        return
      }
      verified.current = true
    }

    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4">
      <div className="max-w-md w-full mx-auto space-y-8">
        <div className="text-center">
          <Link href="/" className="text-2xl font-bold text-orange-600">
            Docs Rok
          </Link>
          <h2 className="mt-4 text-2xl font-semibold text-gray-900">Choose a new password</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                New password
              </label>
              <input id="password" type="password" autoComplete="new-password" required minLength={8}
                value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            <button type="submit" disabled={loading || !tokenHash} className="w-full bg-orange-600 text-white py-2.5 px-4 rounded-lg font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {loading ? 'Saving…' : 'Save password'}
            </button>
          </form>
          <p className="mt-4 text-center text-sm">
            <Link href="/forgot-password" className="text-orange-600 font-medium hover:text-orange-700">Request a new link</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
