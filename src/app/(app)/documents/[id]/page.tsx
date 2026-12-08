import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { markdownToHtml } from '@/lib/documents/markdown-to-html'
import PrintButton from './PrintButton'
import { DOC_CONTENT_CSS } from '@/lib/documents/doc-styles'
import ViewTracker from './ViewTracker'

export const dynamic = 'force-dynamic'

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: doc } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id) // RLS + belt-and-suspenders
    .single()

  if (!doc) notFound()

  const markdown = (doc.content as { markdown?: string })?.markdown ?? ''
  const html = markdownToHtml(markdown)

  return (
    <>
      {/* Print styles — hides chrome, shows only document */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .doc-body { padding: 0 !important; }
          body { background: white !important; }
        }
        ${DOC_CONTENT_CSS}
      `}</style>

      {/* Toolbar — hidden on print */}
      <div className="no-print flex items-center justify-between mb-6">
        <a
          href="/dashboard"
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          ← Back to dashboard
        </a>
        <div className="flex items-center gap-3">
          {/* Plain anchor: a file download, not a client-side navigation */}
          <a
            href={`/documents/${doc.id}/docx`}
            className="inline-flex items-center text-sm font-semibold px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 transition-colors"
          >
            Download Word
          </a>
          <PrintButton docType={doc.type} />
        </div>
        <ViewTracker docType={doc.type} />
      </div>

      {/* Document */}
      <div className="doc-body bg-white rounded-xl border border-gray-200 shadow-sm p-10 max-w-4xl mx-auto">
        {/* Meta header — only visible on screen */}
        <div className="no-print mb-6 pb-6 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-orange-600 uppercase tracking-wider">
              {doc.type.replace(/_/g, ' ')}
            </span>
            {doc.regulatory_citation && (
              <p className="text-xs text-gray-400 mt-1">{doc.regulatory_citation}</p>
            )}
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap">
            Generated {new Date(doc.created_at).toLocaleDateString('en-AU')}
          </span>
        </div>

        {/* Rendered document */}
        <div
          className="doc-content text-gray-800 text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </>
  )
}
