import { unsubscribeLink } from '@/lib/email/unsubscribe'

// ── Shared styles ─────────────────────────────────────────────

const base = (content: string, unsubscribeUrl?: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { margin: 0; padding: 0; background: #f9fafb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .wrapper { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; }
    .header { background: #c2410c; padding: 28px 32px; }
    .header h1 { margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; }
    .body { padding: 32px; color: #374151; font-size: 15px; line-height: 1.6; }
    .body p { margin: 0 0 16px; }
    .cta { display: inline-block; margin: 8px 0 24px; padding: 13px 28px; background: #c2410c; color: #ffffff !important; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; }
    .list { padding-left: 20px; margin: 0 0 16px; }
    .list li { margin-bottom: 6px; }
    .divider { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
    .footer { padding: 20px 32px; background: #f9fafb; color: #9ca3af; font-size: 12px; line-height: 1.5; }
    .footer a { color: #9ca3af; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>Docs Rok</h1></div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>Docs Rok — business paperwork for Australian trade businesses.</p>
      <p>If you didn't create an account, you can safely ignore this email.</p>
      ${unsubscribeUrl ? `<p><a href="${unsubscribeUrl}">Unsubscribe from these emails</a></p>` : ''}
    </div>
  </div>
</body>
</html>
`

// ── Welcome email ─────────────────────────────────────────────

// PIVOT (7 Sept 2026): no more timed trial — 2 free documents, permanently,
// then a $149 one-time purchase for the rest. trialEndsAt param removed.
//
// UNSUBSCRIBE (24 Sept 2026): the link goes on this one too. If a $149
// purchase up front is enough trust to keep someone on the list, it's also
// enough trust to hand them the opt-out from message one.
export function welcomeEmail(params: {
  name: string
  email: string
  userId: string
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.docsrok.com'

  return {
    subject: 'Your Docs Rok documents are ready',
    html: base(`
      <p>Hi ${params.name || 'there'},</p>
      <p>Welcome to Docs Rok. Your first two documents are ready to view, free — no credit card required.</p>
      <p>We've generated one Standard Operating Procedure and one quote/proposal template,
      customised to your business:</p>
      <a href="${appUrl}/dashboard" class="cta">View my documents →</a>
      <p>You can download each one in Word and change anything you like.</p>
      <p>Want the full set — the remaining SOPs, subcontractor pack, and every business policy
      document? Unlock everything for a one-time $149, no subscription.</p>
      <hr class="divider" />
      <p style="font-size:13px; color:#6b7280;">
        These are business templates and starting points — review and adapt each one to your
        business before use. Not legal, financial, or professional advice.
      </p>
    `, unsubscribeLink(params.userId)),
  }
}

// ── Lifecycle nudges for free-plan users ──────────────────────
// Sent by the daily cron to accounts that have not purchased. Day 2 gets them
// back to look at what was generated, day 7 makes the case for the rest of
// the set, day 21 is the last of the hard-sell sequence.
//
// UNSUBSCRIBE / ONGOING (24 Sept 2026): day 21 used to be the actual last
// email — after it, sends just stopped, with no opt-out ever offered. Now
// every one of these carries a real unsubscribe link, and day 21 hands off to
// an infrequent ongoing check-in (nudgeOngoing, below) instead of silence.
// Signing up is enough trust to stay on the list; the unsubscribe link is
// what lets someone actually leave it.

const appUrl = () => process.env.NEXT_PUBLIC_APP_URL ?? 'https://docsrok.com'

export function nudgeDay2(params: { name: string; userId: string }) {
  return {
    subject: 'Your two documents are ready to use',
    html: base(`
      <p>Hi ${params.name || 'there'},</p>
      <p>Your Standard Operating Procedure and quote template are sitting in your account,
      written for your business and your trade. They are yours to keep either way.</p>
      <p>Worth doing once: open the quote template, and use it on the next job you price.
      That is the fastest way to tell whether this is any good.</p>
      <a href="${appUrl()}/dashboard" class="cta">Open my documents &rarr;</a>
    `, unsubscribeLink(params.userId)),
  }
}

export function nudgeDay7(params: { name: string; userId: string }) {
  return {
    subject: 'The rest of your documents',
    html: base(`
      <p>Hi ${params.name || 'there'},</p>
      <p>You have two of your documents. The full set adds the other seven core-process
      SOPs, a quote template for every service you offer, your subcontractor and new-hire
      welcome pack, and all five business policy documents.</p>
      <p>It is a one-time $149. No subscription, no monthly fee, and the documents stay
      yours whether or not you ever log in again.</p>
      <a href="${appUrl()}/upgrade" class="cta">See what is included &rarr;</a>
    `, unsubscribeLink(params.userId)),
  }
}

export function nudgeDay21(params: { name: string; userId: string }) {
  return {
    subject: 'Last one from us for now',
    html: base(`
      <p>Hi ${params.name || 'there'},</p>
      <p>That's the last email about the full document set for now. We'll check in again
      every so often after this, occasionally and only if we've got something worth
      saying, rather than a regular drip.</p>
      <p>Your two free documents stay in your account permanently. If you ever want the
      rest, it is there whenever you need it.</p>
      <a href="${appUrl()}/upgrade" class="cta">Unlock the full set &rarr;</a>
      <hr class="divider" />
      <p style="font-size:13px; color:#6b7280;">
        If the documents were not useful, replying to this email with one line about why
        would genuinely help us make them better.
      </p>
    `, unsubscribeLink(params.userId)),
  }
}

// ── Ongoing check-in (infrequent, indefinite) ──────────────────
// Sent by the daily cron starting 60 days after nudgeDay21, then every 60
// days after that, to anyone who still hasn't purchased and hasn't
// unsubscribed. Deliberately low-key — this is what keeps someone on the
// list without it turning into a drip campaign.
export function nudgeOngoing(params: { name: string; userId: string }) {
  return {
    subject: 'Still there if you need it',
    html: base(`
      <p>Hi ${params.name || 'there'},</p>
      <p>Just a low-key check-in — your two free Docs Rok documents are still sitting in
      your account, and the full set (the other SOPs, subcontractor pack, and business
      policies) is still a one-time $149 if you ever want the rest.</p>
      <p>No action needed either way. We'll only email again occasionally, and you can
      stop hearing from us any time using the link below.</p>
      <a href="${appUrl()}/dashboard" class="cta">Open my documents &rarr;</a>
    `, unsubscribeLink(params.userId)),
  }
}

// ── Purchase confirmed (transactional, so no unsubscribe link) ─

export function purchaseConfirmedEmail(params: { name: string; amount: string | null }) {
  return {
    subject: 'You have full access to Docs Rok',
    html: base(`
      <p>Hi ${params.name || 'there'},</p>
      <p>Thanks for buying Docs Rok.${params.amount ? ` Your payment of <strong>${params.amount}</strong> went through.` : ''}
      It's a one-time payment, so there is nothing to renew or cancel.</p>
      <p>Your dashboard writes the full set after you pay. It takes a few minutes, and each
      document appears there as it's finished. If you closed the page early, open it again
      and use the button to write the rest.</p>
      <a href="${appUrl()}/dashboard" class="cta">Open my dashboard &rarr;</a>
      <p>Need a receipt, or something not right with a document? Reply to this email.</p>
    `),
  }
}

// ── Password reset (transactional, so no unsubscribe link) ────

export function passwordResetEmail(params: { link: string }) {
  return {
    subject: 'Reset your Docs Rok password',
    html: base(`
      <p>Someone asked to reset the password for this Docs Rok account.</p>
      <p><a class="cta" href="${params.link}">Choose a new password</a></p>
      <p>The link works once and expires after a short time. If you didn't ask for it, ignore this email and your password stays the same.</p>
    `),
  }
}
