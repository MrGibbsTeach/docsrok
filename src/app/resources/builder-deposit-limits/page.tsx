import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteNav } from '@/components/SiteNav'
import { SiteFooter } from '@/components/SiteFooter'
import { DepositCalculator } from '@/components/DepositCalculator'
import { DEPOSIT_RULES, RULES_CHECKED } from '@/lib/deposit-rules'
import { SITE_NAME, SITE_URL } from '@/lib/site'

const path = '/resources/builder-deposit-limits'
const title = 'Maximum Builder Deposit by State, With Calculator'
const description =
  'How much deposit can a builder legally ask for? Limits for NSW, VIC, QLD, WA, SA, TAS, NT and ACT, with government sources and a free calculator.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
}

const FAQS = [
  {
    q: 'How much deposit can a builder ask for in Victoria?',
    a: 'Up to 10% if the contract price is under $20,000, and up to 5% if it is $20,000 or more. New rules start on 31 March 2027, so check again before quoting jobs that will be signed after that date.',
  },
  {
    q: 'How much deposit can a builder ask for in NSW?',
    a: 'Up to 10% of the contract price. The cap is the same for small and large home building contracts.',
  },
  {
    q: 'How much deposit can a builder ask for in Queensland?',
    a: 'Up to 20% for work priced at $3,300 or less, 10% from there to under $20,000, and 5% at $20,000 or more. Jobs that are mostly custom work done off site can go to 20%.',
  },
  {
    q: 'How much deposit can a builder or landscaper ask for in WA?',
    a: 'Up to 6.5% for home building work and associated work, including landscaping, priced from $7,500 to $500,000. Cabinetry made mostly off site can go to 20%.',
  },
]

const H2 = 'mt-14 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl'

export default function DepositLimitsPage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: 'Maximum builder deposit by state',
        description,
        author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        dateModified: '2026-12-24',
        mainEntityOfPage: `${SITE_URL}${path}`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }

  return (
    <div className="min-h-screen bg-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SiteNav />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
          How much deposit can a builder ask for?
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-2">
          For home building work, most states cap the deposit at between 5% and 10% of the contract
          price. Ask for more and you can be fined, even if the client agreed to it.
        </p>
        <p className="mb-8 mt-3 text-sm text-muted">
          Checked against government sources on {RULES_CHECKED}. General information, not legal
          advice.
        </p>

        <DepositCalculator />

        <h2 className={H2}>Deposit limits in every state and territory</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {DEPOSIT_RULES.map((r) => (
            <section
              key={r.state}
              id={r.state.toLowerCase()}
              className="grid gap-2 py-6 sm:grid-cols-[13rem_1fr] sm:gap-8"
            >
              <h3 className="font-display text-lg font-bold text-ink">{r.stateLabel}</h3>
              <div className="min-w-0 text-ink-2">
                <p className="font-semibold text-ink">{r.cap}</p>
                <p className="mt-1 text-sm">{r.detail}</p>
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Written contract:</span> {r.writtenContract}
                </p>
                <ul className="mt-2 space-y-1 text-sm">
                  {r.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} rel="noopener" className="text-brand underline">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>

        <h2 className={H2}>Victoria changes on 31 March 2027</h2>
        <p className="mt-4 max-w-2xl text-ink-2">
          The Domestic Building Contracts Amendment Regulations 2026 start that day. The threshold
          for a major domestic building contract goes from $10,000 to $20,000, and deposit limits
          will depend on how much of the job uses modern methods of construction, such as off-site
          manufacturing. If you work in Victoria, review your quote and contract wording before then.
          See{' '}
          <a
            href="https://engage.vic.gov.au/clearer-and-fairer-domestic-building"
            rel="noopener"
            className="text-brand underline"
          >
            Engage Victoria
          </a>{' '}
          for the details.
        </p>

        <h2 className={H2}>What to put on the quote</h2>
        <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 text-ink-2">
          <li>Show the deposit as both a percentage and a dollar amount, including GST.</li>
          <li>Tie each later payment to a stage the client can see, such as frame or lock-up.</li>
          <li>
            Say when a formal building contract will follow. Above the thresholds listed here, do
            not rely on a signed quote alone.
          </li>
        </ul>

        <div className="mt-10 rounded-lg bg-ink p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">Free builder quote template</h2>
          <p className="mt-2 max-w-xl text-white/70">
            Scope by stage, inclusions and exclusions, provisional sums, payment schedule and
            sign-off. Word download, no signup.
          </p>
          <Link
            href="/resources/builder-quote-template"
            className="mt-5 inline-block rounded-md bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Get the template
          </Link>
        </div>

        <h2 className={H2}>Common questions</h2>
        <dl className="mt-4 max-w-2xl space-y-6">
          {FAQS.map((f) => (
            <div key={f.q}>
              <dt className="font-display font-bold text-ink">{f.q}</dt>
              <dd className="mt-1 text-ink-2">{f.a}</dd>
            </div>
          ))}
        </dl>
      </main>

      <SiteFooter />
    </div>
  )
}
