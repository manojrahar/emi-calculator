import React from 'react'
import { formatRupees, yearlySchedule } from '../utils/emi.js'

const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 })

export default function ResultCard({ loan, amount }) {
  const share = loan ? amount / loan.totalPayable : 0
  return (
    <section className="panel result" aria-labelledby="result-heading">
      <div className="result-top">
        <h2 id="result-heading">Monthly EMI</h2>
        <div className="emi-value" aria-live="polite">{loan ? formatRupees(loan.monthlyEmi) : '—'}</div>
        <p>{loan ? 'Estimated monthly instalment' : 'Check the highlighted loan details.'}</p>
      </div>
      {loan && <div className="result-body">
        <h3>Repayment breakdown</h3>
        <div className="split-bar" aria-hidden="true"><i style={{ width: share * 100 + '%' }} /></div>
        <dl className="breakdown">
          <div><dt><i className="dot principal" />Principal <small>{percent.format(share)}</small></dt>
            <dd>{formatRupees(amount)}</dd></div>
          <div><dt><i className="dot interest" />Total interest <small>{percent.format(1 - share)}</small></dt>
            <dd>{formatRupees(loan.totalInterest)}</dd></div>
          <div className="total"><dt>Total amount payable</dt><dd>{formatRupees(loan.totalPayable)}</dd></div>
        </dl>
      </div>}
    </section>
  )
}

export function RepaymentSchedule({ amount, annualRate, months }) {
  const rows = yearlySchedule(amount, annualRate, months)
  return (
    <details className="panel schedule">
      <summary>
        <span><strong>Repayment schedule</strong><small>Year-wise principal, interest and outstanding balance</small></span>
        <span className="chevron" aria-hidden="true" />
      </summary>
      <div className="table-wrap" role="region" aria-label="Year-wise repayments" tabIndex={0}>
        <table aria-label="Year-wise repayment schedule">
          <thead><tr><th scope="col">Year</th><th scope="col">Principal paid</th><th scope="col">Interest paid</th><th scope="col">Balance</th></tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.year}><th scope="row">{row.year}</th><td>{formatRupees(row.principal)}</td>
              <td>{formatRupees(row.interest)}</td><td>{formatRupees(row.balance)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  )
}
