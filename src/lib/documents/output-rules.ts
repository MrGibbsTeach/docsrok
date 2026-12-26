import type { DepositRule } from '@/lib/deposit-rules'

const MARKER = '<<<OWNER NOTES>>>'

// Home building deposit caps do not apply to these.
const NOT_HOME_BUILDING = ['cleaning_services', 'commercial_construction', 'civil_earthworks']
const MENTIONS_DEPOSITS = [
  'terms_of_trade',
  'cancellation_and_refund_policy',
  'invoicing_and_payment',
  'job_intake_and_quoting',
]

/** Rules added to the end of every document prompt. */
export function withOutputRules(
  prompt: string,
  {
    type,
    activityKey,
    industryType,
    deposit,
    checked,
  }: {
    type: string
    activityKey?: string
    industryType: string
    deposit?: DepositRule
    checked: string
  }
): string {
  const usesDeposits =
    type === 'quote_template' || (activityKey !== undefined && MENTIONS_DEPOSITS.includes(activityKey))

  const depositBlock =
    deposit && usesDeposits && !NOT_HOME_BUILDING.includes(industryType)
      ? `
DEPOSIT LIMIT FOR HOME BUILDING WORK IN ${deposit.stateLabel.toUpperCase()} (government sources, checked ${checked}):
- Maximum deposit by contract price: ${deposit.cap}
- ${deposit.detail}
- Written contract: ${deposit.writtenContract}
No deposit in this document may exceed this limit. If you set deposits by price band, the bands must start and end at exactly the prices given here, with "from" and "to" prices included in the limited band.
`
      : ''

  return `${prompt}
${depositBlock}
LEGAL FIGURES: Apart from GST at 10%${depositBlock ? ' and the deposit limit above' : ''}, do not state any legal threshold, percentage, time limit or section number. You may be out of date. Refer to the relevant regulator in general terms instead.

OUTPUT FORMAT: Output the document only. It goes straight to customers and staff, so never put comments, reminders or notes to the business owner inside it. If the owner must check something before using it (a detail that looks wrong or is missing, or a figure you chose), write this line on its own after the end of the document:
${MARKER}
then up to 5 short bullet points in plain English. Leave the line out if there is nothing to check.`
}

/**
 * Separates the document from the notes meant only for its owner. Also catches
 * a trailing "Check before issuing" section, which the model wrote into
 * documents generated before the marker existed.
 */
export function splitOwnerNotes(text: string): { markdown: string; notes: string } {
  const at = text.indexOf(MARKER)
  let markdown = text
  let notes = ''
  if (at !== -1) {
    markdown = text.slice(0, at)
    notes = text.slice(at + MARKER.length)
  } else {
    const trailing = /\n(?:#{1,4} |\*\*)?Check before (?:issuing|using|sending|you)[^\n]*\n+((?:\s*[-*] [^\n]*(?:\n|$)|\s*\n)+)\s*$/i.exec(text)
    if (trailing) {
      markdown = text.slice(0, trailing.index)
      notes = trailing[1]
    }
  }
  // Drop a divider left hanging at the end of the document.
  markdown = markdown.trimEnd().replace(/\n\s*-{3,}$/, '').trimEnd()
  return { markdown, notes: notes.trim() }
}
