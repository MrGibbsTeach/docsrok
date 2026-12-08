import { NextResponse } from 'next/server'
import { markdownToDocx } from '@/lib/documents/markdown-to-docx'
import { LANDSCAPING_QUOTE_SAMPLE as sample } from '@/lib/samples/landscaping-quote-template'

// Built once at deploy time: the content never changes per request.
export const dynamic = 'force-static'

export async function GET() {
  const file = await markdownToDocx(sample.markdown, sample.title)
  return new NextResponse(new Uint8Array(file), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${sample.title}.docx"`,
    },
  })
}
