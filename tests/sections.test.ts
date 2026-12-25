import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DOCUMENT_SECTIONS } from '../src/lib/documents/sections.ts'

test('sections promised on the upgrade page are the ones the prompts ask for', () => {
  const source = readFileSync('src/lib/documents/prompts.ts', 'utf8')
  const builders = {
    sop: 'buildSopPrompt',
    subcontractor_pack: 'buildSubcontractorPackPrompt',
    quote_template: 'buildQuoteTemplatePrompt',
    business_policy: 'buildBusinessPolicyPrompt',
  }
  for (const [type, name] of Object.entries(builders)) {
    const body = source.split(`export function ${name}`)[1].split('\nexport function ')[0]
    const headings = [...body.matchAll(/^### \d+\. (.+)$/gm)].map((m) => m[1].trim())
    assert.deepEqual(DOCUMENT_SECTIONS[type as keyof typeof DOCUMENT_SECTIONS], headings, type)
  }
})
