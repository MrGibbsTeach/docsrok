import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import BusinessForm from './BusinessForm'

export const metadata: Metadata = { title: 'Business details' }

export default async function BusinessPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: business } = await supabase
    .from('businesses')
    .select('name, abn, address, whs_responsible_name, whs_responsible_role')
    .eq('user_id', user.id)
    .single()
  if (!business) redirect('/onboarding')

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl font-bold text-ink">Business details</h1>
      <p className="mb-6 mt-2 text-sm text-muted">
        These go on your documents. Documents you already have keep the old details until you press
        Regenerate on them.
      </p>
      <BusinessForm
        initial={{
          name: business.name ?? '',
          abn: business.abn ?? '',
          address: business.address ?? '',
          contactName: business.whs_responsible_name ?? '',
          contactRole: business.whs_responsible_role ?? '',
        }}
      />
    </div>
  )
}
