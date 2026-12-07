import React from 'react'
import { createRoot } from 'react-dom/client'
import EmiCalculator from './components/EmiCalculator.jsx'
import './index.css'

function App() {
  return (
    <>
      <header className="masthead">
        <div className="page-width brand">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          Rupee Ledger
        </div>
      </header>
      <main className="page-width">
        <h1>Loan EMI calculator</h1>
        <p className="intro">Estimate your monthly instalment and see how your loan breaks down over time.</p>
        <EmiCalculator />
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
