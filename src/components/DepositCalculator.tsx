'use client'

import { useState } from 'react'
import { DEPOSIT_RULES, getDepositRule, maxDeposit } from '@/lib/deposit-rules'

const money = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' })
const FIELD =
  'mt-1 block w-full rounded-md border border-line bg-white px-3 py-2.5 text-base font-normal text-ink'

export function DepositCalculator() {
  const [state, setState] = useState('VIC')
  const [price, setPrice] = useState('45000')

  const value = Number(price.replace(/[$,\s]/g, ''))
  const valid = Number.isFinite(value) && value > 0
  const rule = getDepositRule(state)!
  const result = valid ? maxDeposit(state, value) : null

  return (
    <div className="rounded-lg border-2 border-ink bg-paper p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-ink">Work out the most you can ask for</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-ink-2">
          State or territory
          <select value={state} onChange={(e) => setState(e.target.value)} className={FIELD}>
            {DEPOSIT_RULES.map((r) => (
              <option key={r.state} value={r.state}>
                {r.stateLabel}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-ink-2">
          Contract price inc. GST ($)
          <input
            type="text"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={FIELD}
          />
        </label>
      </div>
      <div className="mt-5 border-t border-line pt-4" aria-live="polite">
        {!result ? (
          <p className="text-ink-2">Enter the contract price to see the limit.</p>
        ) : result.amount !== null ? (
          <p className="text-ink-2">
            Maximum deposit:{' '}
            <strong className="font-display text-2xl text-ink">{money.format(result.amount)}</strong>{' '}
            ({result.percent}% of {money.format(value)})
          </p>
        ) : (
          <p className="font-semibold text-ink">
            We found no set percentage for this price in {rule.stateLabel}.
          </p>
        )}
        <p className="mt-2 text-sm text-muted">{rule.detail}</p>
      </div>
    </div>
  )
}
