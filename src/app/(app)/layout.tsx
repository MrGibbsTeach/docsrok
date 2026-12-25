import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'

// Every page in this group is per-account and behind a login. robots.txt already
// disallows them, but a noindex header is what actually keeps a page out of the
// index if it ever gets linked from somewhere a crawler already trusts.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

// All routes inside (app)/ require authentication.
// Middleware handles the redirect, but this is a belt-and-suspenders server check.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Top nav */}
      <header className="bg-white border-b border-line">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-ink font-display text-sm font-bold text-paper">
              DR
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-ink">Docs Rok</span>
          </Link>
          <div className="flex min-w-0 items-center gap-4">
            <span className="hidden truncate text-sm text-muted sm:inline">{user.email}</span>
            <form action="/auth/signout" method="post" className="shrink-0">
              <button
                type="submit"
                className="text-sm text-ink-2 hover:text-ink transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
