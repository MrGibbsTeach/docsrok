import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteNav } from '@/components/SiteNav'
import { SiteFooter } from '@/components/SiteFooter'
import { markdownToHtml } from '@/lib/documents/markdown-to-html'
import { DOC_CONTENT_CSS } from '@/lib/documents/doc-styles'
import { BUILDER_QUOTE_TEMPLATE as template } from '@/lib/samples/builder-quote-template'

const path = '/resources/builder-quote-template'
const title = 'Free Builder Quote Template (Word) for Australia'
const description =
  'Free construction quote template for Australian builders. Scope by stage, provisional sums, exclusions, payment schedule and sign-off. Word download, no signup.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
}

const TIPS = [
  {
    title: 'List what is not included',
    text: 'Price arguments often start with something the client assumed was in. Rock, asbestos, permit fees and old wiring are worth spelling out.',
  },
  {
    title: 'Separate your allowances',
    text: 'Show prime cost items and provisional sums in their own table, so a client who picks dearer tiles can see why the price moved.',
  },
  {
    title: 'Name the plans you priced',
    text: 'Write down the drawing numbers and revision. If the plans change later, you have a clear starting point for a variation.',
  },
]

export default function BuilderQuoteTemplatePage() {
  return (
    <div className="min-h-screen bg-paper">
      <style>{DOC_CONTENT_CSS}</style>
      <SiteNav />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
          Free builder quote template
        </h1>
        <p className="mt-5 text-lg text-ink-2">
          A construction quote template for Australian builders and renovators. Download it in Word,
          add your logo and fill in the square brackets.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {/* A file download, not a page, so a plain link is right here. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href={`${path}/docx`}
            className="rounded-md bg-brand px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Download in Word
          </a>
          <Link
            href="/resources/builder-deposit-limits"
            className="rounded-md border border-line bg-white px-6 py-3 text-center font-semibold text-ink transition-colors hover:bg-paper-dim"
          >
            Check your state&apos;s deposit limit
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">
          This is a quote, not a building contract, and it is not legal advice. Most states require
          a written contract for home building work above a set price.
        </p>

        <h2 className="mt-12 font-display text-2xl font-bold tracking-tight text-ink">
          Three things that save arguments later
        </h2>
        <dl className="mt-4 divide-y divide-line border-y border-line">
          {TIPS.map((t) => (
            <div key={t.title} className="py-4">
              <dt className="font-display font-bold text-ink">{t.title}</dt>
              <dd className="mt-1 text-sm text-ink-2">{t.text}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 font-display text-2xl font-bold tracking-tight text-ink">
          The full template
        </h2>
        <article
          className="doc-content mt-4 overflow-x-auto rounded-lg border border-line bg-white p-5 text-sm leading-relaxed text-gray-800 sm:p-10"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(template.markdown) }}
        />

        <div className="mt-12 rounded-lg bg-ink p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            Want one written for your business?
          </h2>
          <p className="mt-2 text-white/70">
            Docs Rok writes a quote template for a service you offer, with your business details
            already in it, plus one standard operating procedure. Both are free, no credit card.
          </p>
          <Link
            href="/signup"
            className="mt-5 inline-block rounded-md bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Start free
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
