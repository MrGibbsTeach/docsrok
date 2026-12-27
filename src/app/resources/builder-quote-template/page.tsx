import type { Metadata } from 'next'
import { FreeTemplatePage } from '@/components/FreeTemplatePage'
import { BUILDER_QUOTE_TEMPLATE } from '@/lib/samples/builder-quote-template'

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

export default function BuilderQuoteTemplatePage() {
  return (
    <FreeTemplatePage
      path={path}
      heading="Free builder quote template"
      intro="A construction quote template for Australian builders and renovators. Download it in Word, add your logo and fill in the square brackets."
      disclaimer="This is a quote, not a building contract, and it is not legal advice. Most states require a written contract for home building work above a set price."
      secondary={{ href: '/resources/builder-deposit-limits', label: "Check your state's deposit limit" }}
      tipsHeading="Three things that save arguments later"
      tips={[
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
      ]}
      markdown={BUILDER_QUOTE_TEMPLATE.markdown}
    />
  )
}
