import type { Metadata } from 'next'
import { FreeTemplatePage } from '@/components/FreeTemplatePage'
import { SCOPE_OF_WORKS } from '@/lib/samples/free-templates'

const path = '/resources/scope-of-works-template'
const title = 'Free Scope of Works Template (Word) for Trades'
const description =
  'Free scope of works template for Australian builders and trades. Work by stage, materials and who supplies them, exclusions, assumptions and sign-off.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
}

export default function ScopeOfWorksPage() {
  return (
    <FreeTemplatePage
      path={path}
      heading="Free scope of works template"
      intro="A scope of works says exactly what you will do, what you won't, and who supplies what. Download it in Word and fill in the square brackets."
      disclaimer="General information and a starting point, not legal advice. Attach it to your quote or contract. It does not replace either."
      secondary={{ href: '/resources/variation-form-template', label: 'Get the variation form' }}
      tipsHeading="What makes a scope hold up"
      tips={[
        {
          title: 'Describe the finish, not just the task',
          text: '"Paint bedroom" starts an argument. "Two coats, walls and ceiling, low-sheen white, colour chosen by client" does not.',
        },
        {
          title: 'Say who supplies each item, and by when',
          text: 'If the client is buying the tiles, put a date on it. That is the date your program depends on.',
        },
        {
          title: 'Write down your assumptions',
          text: 'You priced the job on sound walls and clear access. If that turns out to be wrong, the assumption is your reason for a variation.',
        },
      ]}
      markdown={SCOPE_OF_WORKS.markdown}
    />
  )
}
