/**
 * Only allow same-site paths as a post-auth destination. The callback builds
 * `${origin}${next}`, so a value like "@evil.example" or "//evil.example" would
 * otherwise send a freshly signed-in user to another host.
 */
export function safeNext(next: string | null, fallback = '/onboarding'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) {
    return fallback
  }
  return next
}
