import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { markdownToHtml } from '@/lib/documents/markdown-to-html'
import { splitOwnerNotes } from '@/lib/documents/output-rules'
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

  const content = doc.content as { markdown?: string; owner_notes?: string } | null
  const { markdown, notes: embeddedNotes } = splitOwnerNotes(content?.markdown ?? '')
  const ownerNotes = content?.owner_notes || embeddedNotes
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
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <a
          href="/dashboard"
          className="text-sm text-muted hover:text-ink-2 flex items-center gap-1"
        >
          ← Back to dashboard
        </a>
        <div className="flex items-center gap-3">
          {/* Plain anchor: a file download, not a client-side navigation */}
          <a
            href={`/documents/${doc.id}/docx`}
            className="inline-flex items-center text-sm font-semibold px-5 py-2.5 rounded-lg border border-line bg-white text-ink hover:bg-paper-dim transition-colors"
          >
            Download Word
          </a>
          <PrintButton docType={doc.type} />
        </div>
        <ViewTracker docType={doc.type} />
      </div>

      {/* For the owner only: never printed and never in the Word file */}
      {ownerNotes && (
        <aside className="no-print mx-auto mb-6 max-w-4xl rounded-lg border border-brand/25 bg-brand-light p-5">
          <h2 className="font-display font-bold text-ink">Check before you use this</h2>
          <div
            className="doc-content mt-2 text-sm text-ink-2"
            dangerouslySetInnerHTML={{ __html: markdownToHtml(ownerNotes) }}
          />
          <p className="mt-3 text-sm text-ink-2">
            Only you see this box. It isn&apos;t in the PDF or Word file.{' '}
            <a href="/business" className="text-brand underline">
              Update your business details
            </a>
          </p>
        </aside>
      )}

      {/* Document */}
      <div className="doc-body bg-white rounded-xl border border-line shadow-sm p-5 sm:p-10 max-w-4xl mx-auto">
        {/* Meta header — only visible on screen */}
        <div className="no-print mb-6 pb-6 border-b border-line flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-brand uppercase tracking-wider">
              {doc.type.replace(/_/g, ' ')}
            </span>
            {doc.regulatory_citation && (
              <p className="text-xs text-muted mt-1">{doc.regulatory_citation}</p>
            )}
          </div>
          <span className="text-xs text-muted whitespace-nowrap">
            Generated {new Date(doc.created_at).toLocaleDateString('en-AU')}
          </span>
        </div>

        {/* Rendered document */}
        <div
          className="doc-content overflow-x-auto print:overflow-visible text-ink text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </>
  )
}
