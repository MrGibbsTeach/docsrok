-- Signed-in users could write these tables directly with the public anon key,
-- which let anyone mark their own subscription active (skipping payment) or
-- edit document rows to regenerate locked document types.
-- All writes now happen server-side with the service role. Users keep SELECT on
-- their own rows, and INSERT on businesses (onboarding).
drop policy if exists "subscriptions_insert_own" on public.subscriptions;
drop policy if exists "subscriptions_update_own" on public.subscriptions;
drop policy if exists "documents_insert_own" on public.documents;
drop policy if exists "documents_update_own" on public.documents;
drop policy if exists "businesses_update_own" on public.businesses;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
