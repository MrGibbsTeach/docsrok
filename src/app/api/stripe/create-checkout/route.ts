import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { stripe, STRIPE_PRICES } from '@/lib/stripe/client'
import { NextResponse } from 'next/server'
import { track } from '@/lib/analytics/track'

// PIVOT (7 Sept 2026): single one-time purchase, not a monthly plan choice.
// STRIPE_PRICE_CORE now points at the $149 AUD one-off "Full Bundle" price.
export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const priceId = STRIPE_PRICES.core
    if (!priceId || priceId.startsWith('price_your')) {
      return NextResponse.json(
        { error: 'Stripe price not configured. Add STRIPE_PRICE_CORE to .env.local.' },
        { status: 400 }
      )
    }

    // Get or create Stripe customer
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id, status')
      .eq('user_id', user.id)
      .single()

    // One-time purchase: never let someone pay for it twice.
    if (subscription?.status === 'active') {
      return NextResponse.json(
        { error: 'You already have Full Access. Your documents are on your dashboard.' },
        { status: 409 }
      )
    }

    let customerId = subscription?.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email!,
        metadata: { supabase_user_id: user.id },
      })
      customerId = customer.id

      // Users cannot write their own subscription row (that would let them
      // mark themselves paid), so this needs the service role.
      await createAdminClient()
        .from('subscriptions')
        .update({ stripe_customer_id: customerId })
        .eq('user_id', user.id)
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'payment',
      allow_promotion_codes: true,
      success_url: `${appUrl}/dashboard?success=true`,
      cancel_url: `${appUrl}/upgrade`,
      metadata: { supabase_user_id: user.id },
    })

    await track('checkout_started', user.id)

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('Checkout error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout failed' },
      { status: 500 }
    )
  }
}
