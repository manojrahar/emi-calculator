const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

export function formatRupees(amount) {
  return currency.format(amount)
}

export function amountError(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return 'Enter a loan amount greater than ₹0.'
  return ''
}

export function rateError(rate) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) return 'Enter a rate from 0% to 100%.'
  return ''
}

export function termError(months) {
  if (!Number.isInteger(months) || months < 1 || months > 600) {
    return 'Enter a term equal to 1–600 whole months.'
  }
  return ''
}

// Present value of a series of equal monthly payments of one rupee.
// log1p and expm1 preserve precision when the monthly rate is close to zero.
function paymentFactor(rate, months) {
  if (rate === 0) return months
  return -Math.expm1(-months * Math.log1p(rate)) / rate
}

export function calculateEmi(amount, annualRate, months) {
  if (amountError(amount) || rateError(annualRate) || termError(months)) return null

  // Convert the annual percentage to a monthly decimal rate.
  const rate = annualRate / 1200
  if (months === 1) {
    // A single instalment is principal plus one month's interest. Computing the
    // charge directly also preserves half-rupee ties when formatting the result.
    const product = amount * annualRate
    const totalInterest = Number.isFinite(product) ? product / 1200 : amount * rate
    const totalPayable = amount + totalInterest
    return Number.isFinite(totalPayable) ? { monthlyEmi: totalPayable, totalInterest, totalPayable } : null
  }
  const monthlyEmi = amount / paymentFactor(rate, months)

  // Keep full precision through the term. Round only when displaying rupees.
  const totalPayable = rate === 0 ? amount : Math.max(amount, monthlyEmi * months)
  if (!Number.isFinite(totalPayable) || monthlyEmi === 0) return null

  return { monthlyEmi, totalInterest: totalPayable - amount, totalPayable }
}

export function yearlySchedule(amount, annualRate, months) {
  const loan = calculateEmi(amount, annualRate, months)
  if (!loan) return []
  if (months <= 12) return [{ year: 1, principal: amount, interest: loan.totalInterest, balance: 0 }]

  const rows = []
  const rate = annualRate / 1200
  for (let start = 0; start < months; start += 12) {
    const payments = Math.min(12, months - start)
    const remaining = months - start - payments
    // Discount this year's instalments to find the principal repaid during the year.
    // This also works when a long, high-rate loan pays very little principal initially.
    const discount = Math.exp(-remaining * Math.log1p(rate))
    const principal = loan.monthlyEmi * (paymentFactor(rate, payments) * discount)
    const interest = rate === 0 ? 0 : Math.max(0, loan.monthlyEmi * payments - principal)
    const balance = loan.monthlyEmi * paymentFactor(rate, remaining)
    rows.push({ year: rows.length + 1, principal, interest, balance })
  }
  return rows
}
