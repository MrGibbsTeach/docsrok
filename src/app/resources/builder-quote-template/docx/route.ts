import { NextResponse } from 'next/server'
import { markdownToDocx } from '@/lib/documents/markdown-to-docx'
import { BUILDER_QUOTE_TEMPLATE as template } from '@/lib/samples/builder-quote-template'

// Built once at deploy time: the content never changes per request.
export const dynamic = 'force-static'

export async function GET() {
  const file = await markdownToDocx(template.markdown, template.title)
  return new NextResponse(new Uint8Array(file), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${template.title}.docx"`,
    },
  })
}
