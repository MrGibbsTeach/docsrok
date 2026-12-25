import { test } from 'node:test'
import assert from 'node:assert/strict'
import { maxDeposit } from '../src/lib/deposit-rules.ts'

test('deposit caps change at exactly the right contract price', () => {
  const cases: [string, number, number | null][] = [
    ['NSW', 45000, 4500],
    ['VIC', 19999.99, 1999.99], ['VIC', 20000, 1000],
    ['QLD', 3300, 660], ['QLD', 3301, 330.1], ['QLD', 20000, 1000],
    ['WA', 7499, null], ['WA', 7500, 487.5], ['WA', 12500, 812.5], ['WA', 500001, null],
    ['SA', 19999, null], ['SA', 20000, 1000],
    ['TAS', 19999, null], ['TAS', 20000, 2000], ['TAS', 50000, 2500],
    ['NT', 100000, 5000], ['ACT', 50000, null],
  ]
  for (const [state, price, expected] of cases) {
    assert.equal(maxDeposit(state, price).amount, expected, `${state} ${price}`)
  }
})
