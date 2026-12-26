import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { ABN_ERROR, formatAbn, isValidAbn } from '@/lib/abn'

const LIMITS = { name: 120, abn: 20, address: 200, contactName: 100, contactRole: 100 }

// Users have no database write access to businesses, so edits come through here.
// State, trade and services are left out: changing them would no longer match
// the documents already generated.
export async function PATCH(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const field = (key: keyof typeof LIMITS) =>
    typeof body?.[key] === 'string' ? (body[key] as string).replace(/\s+/g, ' ').trim() : ''

  const name = field('name')
  const abn = field('abn')
  if (!name) return NextResponse.json({ error: 'Enter your business name.' }, { status: 400 })
  if (abn && !isValidAbn(abn)) return NextResponse.json({ error: ABN_ERROR }, { status: 400 })
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    if (field(key).length > LIMITS[key]) {
      return NextResponse.json({ error: 'One of those details is too long.' }, { status: 400 })
    }
  }

  const { data, error } = await createAdminClient()
    .from('businesses')
    .update({
      name,
      abn: abn ? formatAbn(abn) : null,
      address: field('address') || null,
      whs_responsible_name: field('contactName') || null,
      whs_responsible_role: field('contactRole') || null,
    })
    .eq('user_id', user.id)
    .select('id')

  if (error || !data?.length) {
    console.error('Business update failed', error)
    return NextResponse.json({ error: "Those details didn't save. Try again." }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}
