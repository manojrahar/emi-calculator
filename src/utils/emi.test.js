import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateEmi, formatRupees, yearlySchedule } from './emi.js'

function close(actual, expected, tolerance = 0.005) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, received ${actual}`)
}

// Reference values calculated independently with decimal arithmetic.
const examples = [
  [500000, 10, 60, 10623.52235563, 137411.34133805],
  [750000, 10.5, 36, 24376.83262852, 127565.97462655],
  [100000, 12, 1, 101000, 1000],
  [1000000, 8.5, 480, 7330.94068289, 2518851.52778601],
]
for (const [amount, rate, months, emi, interest] of examples) {
  test(`₹${amount} at ${rate}% for ${months} months`, () => {
    const result = calculateEmi(amount, rate, months)
    close(result.monthlyEmi, emi)
    close(result.totalInterest, interest)
    close(result.totalPayable, amount + interest)
  })
}

test('a half-rupee interest charge rounds up in the estimate and the schedule', () => {
  const loan = calculateEmi(12000, 2.75, 1)
  assert.equal(loan.totalInterest, 27.5)
  assert.equal(formatRupees(loan.totalInterest), '₹28')
  assert.equal(formatRupees(loan.monthlyEmi), '₹12,028')
  const [year] = yearlySchedule(12000, 2.75, 1)
  assert.equal(year.interest, loan.totalInterest)
  assert.equal(year.principal, 12000)
})

test('zero rate divides the principal into equal payments, without accruing interest', () => {
  assert.deepEqual(calculateEmi(100000, 0, 13), {
    monthlyEmi: 100000 / 13, totalInterest: 0, totalPayable: 100000,
  })
})

test('invalid inputs produce no estimate or repayment schedule', () => {
  for (const [p, a, n] of [
    [0, 0, 1], [-1, 10, 60], [1, -1, 1], [1, 101, 1], [1, 1, 0],
    [1, 1, 601], [1, 1, 1.5], ['', 1, 1], [1, null, 1], [1, 0, '12'],
    [NaN, 0, 1], [1, Infinity, 12], [Infinity, 1, 1], [1e308, 100, 600],
  ]) {
    assert.equal(calculateEmi(p, a, n), null)
    assert.deepEqual(yearlySchedule(p, a, n), [])
  }
})

test('a tiny positive rate approaches an interest-free payment', () => {
  const loan = calculateEmi(120000, 1e-14, 24)
  close(loan.monthlyEmi, 5000)
  close(loan.totalInterest, 0)
})

test('yearly totals reconcile for short, partial-year and long terms', () => {
  for (const months of [1, 12, 13, 59, 60, 359, 480, 600]) {
    for (const rate of [0, 0.001, 10.5, 30, 35, 100]) {
      const amount = 500000
      const loan = calculateEmi(amount, rate, months)
      const rows = yearlySchedule(amount, rate, months)
      assert.equal(rows.length, Math.ceil(months / 12))
      assert.equal(rows.at(-1).balance, 0)
      let balance = amount
      let totalInterest = 0
      for (const row of rows) {
        close(balance - row.principal, row.balance)
        assert.ok(row.principal >= 0 && row.interest >= 0 && row.balance >= 0)
        balance = row.balance
        totalInterest += row.interest
      }
      close(totalInterest, loan.totalInterest)
    }
  }
})

test('year one agrees with twelve monthly interest and principal postings', () => {
  const amount = 650000
  const rate = 9.25
  const emi = calculateEmi(amount, rate, 42).monthlyEmi
  let outstanding = amount
  let interest = 0
  for (let month = 0; month < 12; month++) {
    const charge = outstanding * rate / 1200
    interest += charge
    outstanding -= emi - charge
  }
  const [year] = yearlySchedule(amount, rate, 42)
  close(year.principal, amount - outstanding)
  close(year.interest, interest)
  close(year.balance, outstanding)
})

test('display uses Indian rupee grouping and rounds once', () => {
  assert.equal(formatRupees(637411.341338), '₹6,37,411')
  assert.equal(formatRupees(10623.522355), '₹10,624')
})
