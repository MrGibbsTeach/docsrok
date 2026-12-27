import type { Metadata } from 'next'
import { FreeTemplatePage } from '@/components/FreeTemplatePage'
import { VARIATION_FORM } from '@/lib/samples/free-templates'

const path = '/resources/variation-form-template'
const title = 'Free Building Variation Form Template (Word)'
const description =
  'Free variation form for Australian builders and trades: the change, the new price, the extra time and both signatures. Plus what NSW, VIC, QLD and WA require.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
}

// Government pages read on 27 and 28 December 2026. Re-check Victoria before
// 31 March 2027, when its new domestic building rules start.
const STATES = [
  {
    state: 'New South Wales',
    text: 'Variations to a home building contract must be in writing, signed by both sides and attached to the contract.',
    source: {
      label: 'NSW Government, contracts for residential building work',
      url: 'https://www.nsw.gov.au/housing-and-construction/building-or-renovating-a-home/preparing/contracts',
    },
  },
  {
    state: 'Victoria',
    text: 'For a major domestic building contract, agree in writing before the work starts, including the new total price and completion date. A notice is not needed when the client asked for the change and you reasonably believe it needs no permit change, causes no delay and adds no more than 2% to the original price. New rules start on 31 March 2027.',
    source: {
      label: 'Consumer Affairs Victoria, changing a domestic building contract price',
      url: 'https://consumer.vic.gov.au/licensing-and-registration/builders-and-tradespeople/running-your-business/domestic-building-contracts/changing-a-domestic-building-contract-price',
    },
  },
  {
    state: 'Queensland',
    text: 'The owner must agree in writing. Give them a copy before the extra work starts or within 5 business days of agreeing, whichever comes first. There is an exception for urgent work. You cannot ask to be paid for a variation before that work starts.',
    source: {
      label: 'QBCC, contract changes and variations',
      url: 'https://qbcc.qld.gov.au/running-business/contracts/contract-changes-variations',
    },
  },
  {
    state: 'Western Australia',
    text: 'A variation must be in writing, dated and signed by both sides before the extra work starts. The home building contract rules cover fixed price contracts from $7,500 to $500,000.',
    source: {
      label: 'WA Government, obligations for building service providers',
      url: 'https://www.wa.gov.au/government/multi-step-guides/information-and-obligations-registered-building-service-providers',
    },
  },
]

export default function VariationFormPage() {
  return (
    <FreeTemplatePage
      path={path}
      heading="Free building variation form"
      intro="The client wants one more window. Before anyone picks up a tool, get the change, the price and the extra days in writing, signed by both of you."
      disclaimer="General information and a starting point, not legal advice. If your contract comes with its own variation form, use that one."
      secondary={{ href: '/resources/scope-of-works-template', label: 'Get the scope of works' }}
      tipsHeading="How to use it without slowing the job down"
      tips={[
        {
          title: 'Fill it in on the spot',
          text: 'Do it while you and the client are both looking at the problem. A form written a week later is easier to argue with.',
        },
        {
          title: 'Show the new total, not just the extra',
          text: 'Several small variations add up. A running contract price on every form means the final invoice surprises nobody.',
        },
        {
          title: 'Always fill in the time section',
          text: 'If the change adds no days, write zero. That is much clearer than a blank space when the finish date comes up.',
        },
      ]}
      markdown={VARIATION_FORM.markdown}
    >
      <h2 className="mt-12 font-display text-2xl font-bold tracking-tight text-ink">
        What your state requires for home building work
      </h2>
      <p className="mt-2 text-sm text-muted">
        Checked against government sources on 28 December 2026.
      </p>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {STATES.map((s) => (
          <section key={s.state} className="py-4">
            <h3 className="font-display font-bold text-ink">{s.state}</h3>
            <p className="mt-1 text-sm text-ink-2">{s.text}</p>
            <a href={s.source.url} rel="noopener" className="mt-1 inline-block text-sm text-brand underline">
              {s.source.label}
            </a>
          </section>
        ))}
      </div>
    </FreeTemplatePage>
  )
}
