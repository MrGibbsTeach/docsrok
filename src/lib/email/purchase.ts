import { createAdminClient } from '@/lib/supabase/admin'
import { sendEmail } from '@/lib/email/resend'
import { purchaseConfirmedEmail } from '@/lib/email/templates'

/**
 * Sent once per customer, claimed through the unique constraint on email_log so
 * a repeated Stripe webhook cannot send it twice. Never throws: the purchase is
 * already recorded, and a mail problem must not make Stripe retry the webhook.
 */
export async function sendPurchaseEmail(
  userId: string,
  amountTotal: number | null,
  currency: string | null
): Promise<void> {
  try {
    const supabase = createAdminClient()
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', userId)
      .single()
    if (!profile?.email) return

    const { error: claimError } = await supabase
      .from('email_log')
      .insert({ user_id: userId, template: 'purchase' })
    if (claimError) return

    const amount =
      amountTotal === null
        ? null
        : `$${(amountTotal / 100).toFixed(2)} ${(currency ?? 'aud').toUpperCase()}`
    const mail = purchaseConfirmedEmail({ name: profile.full_name?.trim().split(/\s+/)[0] ?? '', amount })
    const sent = await sendEmail({ to: profile.email, subject: mail.subject, html: mail.html })
    if (!sent) {
      await supabase.from('email_log').delete().eq('user_id', userId).eq('template', 'purchase')
    }
  } catch (err) {
    console.error('sendPurchaseEmail failed:', err)
  }
}
