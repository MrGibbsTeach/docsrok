import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteNav } from '@/components/SiteNav'
import { SiteFooter } from '@/components/SiteFooter'
import { markdownToHtml } from '@/lib/documents/markdown-to-html'
import { DOC_CONTENT_CSS } from '@/lib/documents/doc-styles'
import { LANDSCAPING_QUOTE_SAMPLE as sample } from '@/lib/samples/landscaping-quote-template'

const description =
  'A full landscaping quote template as Docs Rok generates it: scope stages, inclusions and exclusions, pricing table, payment terms and sign-off. Free to read and download as Word.'

export const metadata: Metadata = {
  title: 'Sample landscaping quote template (free Word download)',
  description,
  alternates: { canonical: `/samples/${sample.slug}` },
}

export default function SamplePage() {
  return (
    <div className="min-h-screen bg-paper">
      <style>{DOC_CONTENT_CSS}</style>
      <SiteNav />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {sample.title}
        </h1>
        <p className="mt-4 text-ink-2">
          This is what Docs Rok produced for a Western Australian landscaping business, with the
          business details replaced by a made-up one. Yours is written for your trade, your state
          and the services you list. Square brackets are the parts you fill in for each job.
        </p>
        <p className="mt-2 text-sm text-muted">
          A template, not legal advice. Check the{' '}
          <Link href="/resources/builder-deposit-limits" className="text-brand underline">
            deposit limit in your state
          </Link>{' '}
          before you use it.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/signup"
            className="rounded-md bg-brand px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Get yours free
          </Link>
          <a
            href={`/samples/${sample.slug}/docx`}
            className="rounded-md border border-line bg-white px-6 py-3 text-center font-semibold text-ink transition-colors hover:bg-paper-dim"
          >
            Download this sample (Word)
          </a>
        </div>

        <article
          className="doc-content mt-10 overflow-x-auto rounded-lg border border-line bg-white p-5 text-sm leading-relaxed text-gray-800 sm:p-10"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(sample.markdown) }}
        />
      </main>

      <SiteFooter />
    </div>
  )
}
