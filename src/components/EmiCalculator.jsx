import React, { useState } from 'react'
import InputField from './InputField.jsx'
import ResultCard, { RepaymentSchedule } from './ResultCard.jsx'
import { amountError, calculateEmi, formatRupees, rateError, termError } from '../utils/emi.js'

function termInMonths(text, unit) {
  if (unit === 'months') return Number(text)
  const months = Number(text) * 12
  // Converting a recurring decimal year back to months can introduce one floating-point unit of error.
  const nearest = Math.round(months)
  if (Math.abs(nearest - months) <= Number.EPSILON * Math.abs(months)) return nearest
  return months
}

export default function EmiCalculator() {
  const [amount, setAmount] = useState('500000')
  const [rate, setRate] = useState('10')
  const [term, setTerm] = useState('60')
  const [unit, setUnit] = useState('months')
  const months = termInMonths(term, unit)
  const principal = Number(amount)
  const annualRate = Number(rate)
  const amountMessage = amount === '' ? 'Enter a loan amount.' : amountError(principal)
  const rateMessage = rate === '' ? 'Enter an annual interest rate.' : rateError(annualRate)
  const termMessage = term === '' ? 'Enter a loan tenure.' : termError(months)
  const validFields = !amountMessage && !rateMessage && !termMessage
  const loan = validFields ? calculateEmi(principal, annualRate, months) : null

  function changeUnit(next) {
    if (unit === next) return
    if (term !== '') setTerm(String(next === 'years' ? months / 12 : months))
    setUnit(next)
  }

  return (
    <>
      <div className="calculator-grid">
        <section className="panel inputs" aria-labelledby="details-heading">
          <h2 id="details-heading">Loan details</h2>
          <InputField id="amount" label="Loan amount" unit="₹" value={amount} onChange={setAmount}
            error={amountMessage || (validFields && !loan ? 'Enter an amount within the calculation range.' : '')}
            min={0} sliderMin={1000} sliderMax={10000000} sliderStep={1000}
            sliderValue={principal} onSlide={value => setAmount(String(value))} formatLimit={formatRupees} />
          <InputField id="rate" label="Annual interest rate" unit="%" value={rate} onChange={setRate}
            error={rateMessage} min={0} max={100} sliderMin={0} sliderMax={30} sliderStep={0.1}
            sliderValue={annualRate} onSlide={value => setRate(String(value))} formatLimit={value => value + '%'} />
          <InputField id="term" label="Loan tenure" unit={unit} value={term} onChange={setTerm}
            error={termMessage} min={unit === 'years' ? 1 / 12 : 1} max={unit === 'years' ? 50 : 600}
            step={unit === 'years' ? 'any' : 1} sliderMin={1} sliderMax={360} sliderStep={1}
            sliderValue={months} onSlide={value => setTerm(String(unit === 'years' ? value / 12 : value))}
            formatLimit={value => value + (value === 1 ? ' month' : ' months')}>
            <div className="unit-toggle" role="group" aria-label="Tenure unit">
              {['months', 'years'].map(option => (
                <button key={option} type="button" aria-pressed={unit === option}
                  onClick={() => changeUnit(option)}>{option}</button>
              ))}
            </div>
          </InputField>
        </section>
        <ResultCard loan={loan} amount={principal} />
      </div>
      {loan && <RepaymentSchedule amount={principal} annualRate={annualRate} months={months} />}
    </>
  )
}
