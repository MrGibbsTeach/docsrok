import type { DocumentType } from '@/lib/types'

// The sections each prompt in prompts.ts asks for, shown on the upgrade page.
// tests/sections.test.ts fails if the two drift apart.
export const DOCUMENT_SECTIONS: Record<DocumentType, string[]> = {
  sop: [
    'Purpose & Scope',
    'Roles & Responsibilities',
    'Step-by-Step Procedure',
    'Quality Checkpoints',
    'Common Issues & How to Handle Them',
    'Review Schedule',
  ],
  subcontractor_pack: [
    'Welcome & Company Overview',
    'Code of Conduct & Expectations',
    'Standard Site/Job Protocols',
    'Communication Expectations',
    'Invoicing/Payment Terms for Subcontractors',
    'Who to Contact for What',
  ],
  quote_template: [
    'Cover / Introduction',
    'Scope of Work',
    'Inclusions / Exclusions',
    'Pricing Table Structure',
    'Terms',
    'Acceptance / Signature Block',
  ],
  business_policy: [
    'Purpose',
    'Scope',
    'Policy Statement',
    'Procedure / How This Works in Practice',
    'Responsibilities',
    'Review',
  ],
}
