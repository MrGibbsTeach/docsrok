import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe/client'
import { NextResponse } from 'next/server'

// Called by plain HTML forms, so every outcome is a redirect. Returning JSON
// here left customers looking at raw text. 303 turns the POST into a GET.
export async function POST(request: Request) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin
  const goTo = (url: string) => NextResponse.redirect(url, 303)

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return goTo(`${appUrl}/login`)

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()
    if (!subscription?.stripe_customer_id) return goTo(`${appUrl}/dashboard?billing=unavailable`)

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${appUrl}/dashboard`,
    })
    return goTo(session.url)
  } catch (err) {
    console.error('Portal error:', err)
    return goTo(`${appUrl}/dashboard?billing=unavailable`)
  }
}
