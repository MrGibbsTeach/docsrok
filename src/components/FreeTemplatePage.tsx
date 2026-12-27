import type { ReactNode } from 'react'
import Link from 'next/link'
import { SiteNav } from '@/components/SiteNav'
import { SiteFooter } from '@/components/SiteFooter'
import { markdownToHtml } from '@/lib/documents/markdown-to-html'
import { DOC_CONTENT_CSS } from '@/lib/documents/doc-styles'

/** Layout shared by the free Word templates under /resources. */
export function FreeTemplatePage({
  path,
  heading,
  intro,
  disclaimer,
  secondary,
  tipsHeading,
  tips,
  markdown,
  children,
}: {
  path: string
  heading: string
  intro: string
  disclaimer: string
  secondary: { href: string; label: string }
  tipsHeading: string
  tips: { title: string; text: string }[]
  markdown: string
  children?: ReactNode
}) {
  return (
    <div className="min-h-screen bg-paper">
      <style>{DOC_CONTENT_CSS}</style>
      <SiteNav />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
          {heading}
        </h1>
        <p className="mt-5 text-lg text-ink-2">{intro}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={`${path}/docx`}
            className="rounded-md bg-brand px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Download in Word
          </a>
          <Link
            href={secondary.href}
            className="rounded-md border border-line bg-white px-6 py-3 text-center font-semibold text-ink transition-colors hover:bg-paper-dim"
          >
            {secondary.label}
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">{disclaimer}</p>

        <h2 className="mt-12 font-display text-2xl font-bold tracking-tight text-ink">
          {tipsHeading}
        </h2>
        <dl className="mt-4 divide-y divide-line border-y border-line">
          {tips.map((t) => (
            <div key={t.title} className="py-4">
              <dt className="font-display font-bold text-ink">{t.title}</dt>
              <dd className="mt-1 text-sm text-ink-2">{t.text}</dd>
            </div>
          ))}
        </dl>

        {children}

        <h2 className="mt-12 font-display text-2xl font-bold tracking-tight text-ink">
          The full template
        </h2>
        <article
          className="doc-content mt-4 overflow-x-auto rounded-lg border border-line bg-white p-5 text-sm leading-relaxed text-ink sm:p-10"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(markdown) }}
        />

        <div className="mt-12 rounded-lg bg-ink p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            Want paperwork written for your business?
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
