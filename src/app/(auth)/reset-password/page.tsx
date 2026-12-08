import type { Metadata } from 'next'
import ResetPasswordForm from './ResetPasswordForm'

// The URL carries a one-time token: keep it out of indexes and referrers.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string }>
}) {
  const { token_hash } = await searchParams
  return <ResetPasswordForm tokenHash={token_hash ?? ''} />
}
