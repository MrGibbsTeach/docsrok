# Technical handover (public-safe subset)

Last updated: 18 Oct 2026. Master at `4b936a0`. No business figures, customer data or secrets belong in this file.

## Document quality (26 Dec 2026)
- `claude-opus-5-6` confirmed working on production (two policies regenerated).
- `src/lib/documents/output-rules.ts` adds shared rules to every prompt: notes to the owner go after a marker and are stored in `content.owner_notes`, shown on screen only, never in the PDF or Word file. Older documents with a trailing "Check before issuing" section are handled when viewed.
- Legal figures come only from `src/lib/deposit-rules.ts`. The model is told not to state any others.
- Users edit name, ABN, address and contact at `/business` (`PATCH /api/business`). ABNs are checked with the checksum.

## Site conventions (25 Dec 2026)
- Colours: use the tokens in `globals.css` (`brand`, `ink`, `muted`, `line`, `paper`), never `gray-*` or `orange-*`.
- `src/lib/documents/sections.ts` lists what is inside each document for the upgrade page. A test fails if it drifts from the prompts.
- Price wording is "$149 AUD is the total you pay" everywhere. Checkout adds no tax.
- Privacy policy must match reality: the database is in Singapore (`ap-southeast-1`).
- `public/<key>.txt` is the IndexNow key. Do not delete it.

## Generation and payments (25 Dec 2026)
- **28 Dec 2026, emails and free templates:** buyers now get one confirmation email (`src/lib/email/purchase.ts`, claimed via `email_log` template `purchase`). All mail has reply-to support@docsrok.com. Refunded users (`canceled`) no longer get sales nudges. Free Word templates share `FreeTemplatePage.tsx` and `src/lib/free-resources.ts` (home page, hub and sitemap read that list). State variation rules live in `resources/variation-form-template/page.tsx`: re-check Victoria before 31 March 2027. Trigger functions can no longer be called through the API (migration `20261227000000`).
- **Model:** set only in `src/lib/documents/claude.ts`. `claude-opus-4-5` retires 22 Jan 2027, so this moved to `claude-opus-5-6` with `claude-opus-5-5` as fallback. Thinking is always on: read blocks by type, and thinking counts towards `max_tokens`.
- Each document is saved as it finishes. A run stops starting new ones after 140 s and returns `remaining`; calling again fills the gaps.
- `PurchaseProgress` runs on `/dashboard?success=true`: waits for the webhook, then writes the full set.
- `charge.refunded` (full refunds only) removes Full Access. The event must be ticked on the Stripe webhook endpoint.
- **Tests:** `npm test`, and `npm run test:e2e` against fake Supabase and Claude servers (build with `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54999`). Both run on every pull request.

## Stack
Next.js 16 (App Router, Turbopack) on Vercel (syd1). Supabase Postgres + Auth with RLS. Stripe Checkout (one-time purchase). Resend for outbound email. Documents generated with the Claude API (`claude-opus-4-5`, `max_tokens` 4096, concurrency 8 with retry/backoff). Tables: profiles, businesses, subscriptions, documents, analytics_events, email_log. Migrations are in `supabase/`.

## Behaviour to preserve
- Free tier gives 2 documents, one-time purchase unlocks the full 24-document set.
- Generation is guarded by a per-business lock (`businesses.generation_started_at`, 6 min TTL) and a unique partial index on current documents. Do not reintroduce a generate button on the in-progress dashboard state.
- First-touch attribution (`ref`, `utm_*`, `gclid`, referrer, landing) is stored in a 90-day `dr_src` cookie by middleware and written to `signup_completed` props.
- Lifecycle emails always carry a one-click unsubscribe. A daily cron keeps the free Supabase project from pausing.
- Legacy WHS types and prompts remain in code but must stay unreachable from the UI.

## Lessons
- RLS blocks server paths with no user session (webhooks, cron). Use a lazily built service-role client and check affected row counts.
- If the UI can produce new values, widen the DB CHECK constraints and test at the edges.
- Module-level `throw` in an SDK client breaks the Vercel build. Env vars added after a deploy need a redeploy.
- Stripe SDK v22: `current_period_end` is on subscription items; `apiVersion` must be `2026-06-24.dahlia`.
- `next build` fails offline on the Google Fonts fetch in `layout.tsx`; stub it for a local build check.
- On Windows, `.git/index.lock` can stick; delete it rather than working around with git plumbing.

## Open engineering tasks
1. Verify the Vercel deployment for `4b936a0` is READY and a fresh test business generates exactly once.
2. Confirm attribution lands on the next real signup.
3. Free-to-paid conversion work: pick the two most impressive free documents, make the paywall preview the locked ones, review the ad landing page.

## Session log
- 18 Oct 2026: handover system added (this file, AGENTS.md section). No code changes.
- 9 Nov 2026: /upgrade is now a server page (`page.tsx`) that names the user's still-locked documents, passed to `UpgradeClient.tsx`. Customer-facing support address changed from the never-configured docsrok.com.au to support@docsrok.com (upgrade, privacy, terms); email template fallback URL now https://www.docsrok.com. Commit 3088180, Vercel READY.
- 8 Dec 2026: password reset (own link via Resend, `/forgot-password`, `/reset-password`), open redirect fixed in `/auth/callback`, Word download at `/documents/[id]/docx`, `document_viewed` / `document_printed` / `document_downloaded` events, `public/llms.txt`, Victorian regulator names (pages and generation prompts), "WHS officer" fallback removed from business-ops prompts, "Fully editable" and "Most popular" claims removed. Branch `t-01-week1-fixes`. Also: public sample at `/samples/landscaping-quote-template` (real generator output), HTML escaping in the document renderer, `[X]` placeholders no longer render as ticked boxes. Not yet verified on production: a real reset email end to end.
- 9 Dec 2026: all writes to documents, businesses and subscriptions now go through the service role; user write policies removed (`20261209000000_remove_user_write_policies.sql`). Do not add client-side writes to those tables. Regeneration keeps the old document if the new one fails; free accounts are capped at 8 document rows.
- 24 Dec 2026: Next.js 16.2.9 to 16.5.3 (PR #5, clears 20 npm audit advisories, 2 critical). Builder pages (PR #6): `/resources/builder-deposit-limits` with calculator, `/resources/builder-quote-template` with Word download, deposit section on the three builder state pages. State rules live in `src/lib/deposit-rules.ts`: government sources only, re-verify every row before 31 March 2027 when the Victorian rules change. `middleware.ts` still works but Next now prefers `proxy.ts`.
