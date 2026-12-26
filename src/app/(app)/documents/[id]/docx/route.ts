import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { markdownToDocx } from '@/lib/documents/markdown-to-docx'
import { splitOwnerNotes } from '@/lib/documents/output-rules'
import { track } from '@/lib/analytics/track'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', request.url))

  const { data: doc } = await supabase
    .from('documents')
    .select('title, type, content')
    .eq('id', id)
    .eq('user_id', user.id) // RLS + belt-and-suspenders
    .single()
  if (!doc) return new NextResponse('Not found', { status: 404 })

  const { markdown } = splitOwnerNotes((doc.content as { markdown?: string })?.markdown ?? '')
  const file = await markdownToDocx(markdown, doc.title)
  await track('document_downloaded', user.id, { doc_type: doc.type })

  const name = doc.title.replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100) || 'document'

  return new NextResponse(new Uint8Array(file), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${name}.docx"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
