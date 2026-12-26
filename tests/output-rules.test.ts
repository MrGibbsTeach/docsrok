import { test } from 'node:test'
import assert from 'node:assert/strict'
import { splitOwnerNotes, withOutputRules } from '../src/lib/documents/output-rules.ts'
import { getDepositRule } from '../src/lib/deposit-rules.ts'
import { isValidAbn, formatAbn } from '../src/lib/abn.ts'

test('strips the notes written into documents before 27 Dec 2026', () => {
  const doc = '# Policy\n\nText.\n\n---\n*Issued by Co.*'
  const old = `${doc}\n\n---\n\n**Check before issuing (not part of the policy):**\n\n- **ABN:** 10 digits.\n- **Address:** Add it.`
  assert.deepEqual(splitOwnerNotes(old), { markdown: doc, notes: '- **ABN:** 10 digits.\n- **Address:** Add it.' })
})

test('leaves ordinary documents alone', () => {
  const doc = '# SOP\n\n**Check before sending the quote:**\n\n- Price\n\n### 5. Next\n\nMore.'
  assert.deepEqual(splitOwnerNotes(doc), { markdown: doc, notes: '' })
})

test('deposit limits go only where they apply', () => {
  const rules = (type: string, activityKey: string, industryType: string) =>
    withOutputRules('P', { type, activityKey, industryType, deposit: getDepositRule('WA'), checked: 'today' })
  assert.match(rules('business_policy', 'terms_of_trade', 'landscaping'), /6\.5%/)
  assert.doesNotMatch(rules('business_policy', 'code_of_conduct', 'landscaping'), /6\.5%/)
  assert.doesNotMatch(rules('quote_template', 'x', 'cleaning_services'), /6\.5%/)
})

test('ABN checksum', () => {
  assert.equal(isValidAbn('51 824 753 556'), true)
  assert.equal(isValidAbn('51 824 753 557'), false)
  assert.equal(isValidAbn('1365263111'), false)
  assert.equal(formatAbn('51824753556'), '51 824 753 556')
})
