// Maximum deposits for home building work, by state and territory.
//
// RULES FOR THIS FILE: every value comes from the government or regulator page
// in `sources`, read on RULES_CHECKED. Never fill a gap from memory or with AI.
// Victoria changes on 31 March 2027: re-verify every row before then.

export const RULES_CHECKED = '24 December 2026'

export type DepositRule = {
  state: string
  stateLabel: string
  /** Short cap shown first. */
  cap: string
  detail: string
  writtenContract: string
  sources: { label: string; url: string }[]
}

export const DEPOSIT_RULES: DepositRule[] = [
  {
    state: 'NSW',
    stateLabel: 'New South Wales',
    cap: '10%',
    detail: 'The same 10% cap applies to small and large home building contracts.',
    writtenContract:
      'Over $5,000 including GST. Jobs over $20,000 need the longer form of contract.',
    sources: [
      {
        label: 'NSW Government, guide to providing home building contracts',
        url: 'https://www.nsw.gov.au/housing-and-construction/compliance-and-regulation/your-obligations-to-your-customers/guide-to-providing-home-building-contracts',
      },
    ],
  },
  {
    state: 'VIC',
    stateLabel: 'Victoria',
    cap: '10% under $20,000, then 5%',
    detail:
      'The 5% cap starts at a contract price of exactly $20,000. New rules start on 31 March 2027.',
    writtenContract:
      'Work over $10,000 needs a major domestic building contract. That threshold moves to $20,000 on 31 March 2027.',
    sources: [
      {
        label: 'Consumer Affairs Victoria, deposits and payments',
        url: 'https://www.consumer.vic.gov.au/licensing-and-registration/builders-and-tradespeople/running-your-business/deposits-and-payments',
      },
      {
        label: 'Victorian Government, building reform',
        url: 'https://www.planning.vic.gov.au/guides-and-resources/building-policy/building-reform',
      },
    ],
  },
  {
    state: 'QLD',
    stateLabel: 'Queensland',
    cap: '20% to $3,300, 10% under $20,000, then 5%',
    detail:
      'Up to 20% is allowed at any price if more than half the contract value is custom work done off site, such as made-to-measure cabinetry.',
    writtenContract: 'Domestic building work over $3,300.',
    sources: [
      {
        label: 'QBCC, deposits and progress payments',
        url: 'https://www.qbcc.qld.gov.au/node/7126',
      },
      { label: 'QBCC, contracts and payments', url: 'https://qbcc.qld.gov.au/node/1331' },
    ],
  },
  {
    state: 'WA',
    stateLabel: 'Western Australia',
    cap: '6.5% from $7,500 to $500,000',
    detail:
      'Also covers associated work such as landscaping, sheds and pools. Cabinetry made mostly off site can go to 20%. Outside that price range the Act sets no limit.',
    writtenContract: 'Fixed price home building work from $7,500 to $500,000.',
    sources: [
      {
        label: 'Building and Energy WA, building or renovating your home',
        url: 'https://www.wa.gov.au/organisation/building-and-energy/building-or-renovating-your-home',
      },
      {
        label: 'Building and Energy WA, industry bulletin 130 (cabinetry)',
        url: 'https://wa.gov.au/system/files/2024-10/industry_bulletin_130_-_home_building_regs_2020.pdf',
      },
      {
        label: 'Building and Energy WA, associated work and landscaping',
        url: 'https://commerce.wa.gov.au/announcements/fines-and-spent-conviction-northern-suburbs-landscaper',
      },
    ],
  },
  {
    state: 'SA',
    stateLabel: 'South Australia',
    cap: '5% from $20,000',
    detail:
      'For smaller jobs the state guide gives no percentage, while the consumer notice in the regulations refers to a $1,000 limit. Check smaller jobs with Consumer and Business Services.',
    writtenContract:
      'Domestic building work of $20,000 or more. Older pages still show $12,000, which ended in November 2025.',
    sources: [
      {
        label: 'SA Government, builder responsibilities',
        url: 'https://www.sa.gov.au/topics/business-and-trade/building-industry/planning-professionals/builder-responsibilities',
      },
      {
        label: 'Building Work Contractors Regulations 2026 (Schedule 2 notice)',
        url: 'https://www.legislation.sa.gov.au/_legislation-documents/lz/c/r/building-work-contractors-regulations-2026/current/2026.58.auth.pdf',
      },
    ],
  },
  {
    state: 'TAS',
    stateLabel: 'Tasmania',
    cap: '10% from $20,000, 5% from $50,000',
    detail:
      'Up to 20% if more than half the contract price is work done off site. The Act does not apply under $20,000.',
    writtenContract: 'Residential building work of $20,000 or more.',
    sources: [
      {
        label:
          'Residential Building Work Contracts and Dispute Resolution Act 2016 (sections 9, 13 and 41)',
        url: 'https://www.legislation.tas.gov.au/view/whole/html/inforce/current/act-2016-032',
      },
      {
        label: 'Regulations 2016 (regulation 6, the $50,000 amount)',
        url: 'https://www.legislation.tas.gov.au/view/whole/html/inforce/current/sr-2016-089',
      },
    ],
  },
  {
    state: 'NT',
    stateLabel: 'Northern Territory',
    cap: '5%',
    detail: 'Applies to residential building contracts for prescribed work.',
    writtenContract: 'Prescribed residential building work.',
    sources: [
      {
        label: 'NT Government, signing a residential building contract',
        url: 'https://nt.gov.au/property/building/build-or-renovate-your-home/building-and-renovating-a-home/signing-a-residential-building-contract',
      },
    ],
  },
  {
    state: 'ACT',
    stateLabel: 'Australian Capital Territory',
    cap: 'No set percentage found',
    detail:
      'The ACT Government points owners to the insurance limit instead: $10,000 is the most they can claim back on a deposit.',
    writtenContract: 'Not required by ACT law, but strongly recommended.',
    sources: [
      {
        label: 'ACT Government, hiring a builder',
        url: 'https://www.planning.act.gov.au/community/build-or-renovate/before-you-start/building-contracts/hiring-a-builder',
      },
    ],
  },
]

export function getDepositRule(state: string): DepositRule | undefined {
  return DEPOSIT_RULES.find((r) => r.state === state)
}

/**
 * Standard cap for a contract price, ignoring the off-site exceptions.
 * percent is null where no percentage applies; the caller shows `detail`.
 */
export function maxDeposit(
  state: string,
  price: number
): { percent: number | null; amount: number | null } {
  let percent: number | null = null
  if (state === 'NSW') percent = 10
  else if (state === 'VIC') percent = price < 20000 ? 10 : 5
  else if (state === 'QLD') percent = price <= 3300 ? 20 : price < 20000 ? 10 : 5
  else if (state === 'WA') percent = price >= 7500 && price <= 500000 ? 6.5 : null
  else if (state === 'SA') percent = price >= 20000 ? 5 : null
  else if (state === 'TAS') percent = price < 20000 ? null : price < 50000 ? 10 : 5
  else if (state === 'NT') percent = 5
  // Round down to the cent so the answer never exceeds the cap.
  const amount =
    percent === null ? null : Math.floor((Math.round(price * 100) * percent) / 100) / 100
  return { percent, amount }
}
