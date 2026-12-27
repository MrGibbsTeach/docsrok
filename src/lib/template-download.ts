import { NextResponse } from 'next/server'
import { markdownToDocx } from '@/lib/documents/markdown-to-docx'

export async function templateDownload(template: { title: string; markdown: string }) {
  const file = await markdownToDocx(template.markdown, template.title)
  return new NextResponse(new Uint8Array(file), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${template.title}.docx"`,
    },
  })
}
