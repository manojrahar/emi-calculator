# Loan EMI calculator

Enter a loan amount, annual interest rate and tenure to calculate the monthly instalment and total interest for a fixed-rate loan. The opening values are editable. Expand **Repayment schedule** for year-end balances.

## Run locally

Use Node.js 22.12 or later. From the project folder, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for the calculation tests and `npm run build` to create the production files in `dist/`.

## Calculation

The React component lives in `src/components/EmiCalculator.jsx`. It validates the inputs and calls `calculateEmi` in `src/utils/emi.js`.

For principal `P`, monthly rate `r = annualRate / 1200` and term `n` in months:

```text
EMI = P × r / (1 − (1 + r)^(−n))
Total interest = EMI × n − P
```

At 0% interest, EMI is simply `P / n`. Totals use the unrounded EMI. Each displayed amount is rounded to the nearest rupee.

## Quick checks

| Loan amount | Annual rate | Months | Monthly EMI | Total interest |
| ---: | ---: | ---: | ---: | ---: |
| ₹5,00,000 | 10% | 60 | ₹10,624 | ₹1,37,411 |
| ₹1,20,000 | 0% | 24 | ₹5,000 | ₹0 |
| ₹12,000 | 2.75% | 1 | ₹12,028 | ₹28 |

Switch 1.5 years to months to see 18. Clear the interest field to see its error and hide the estimate. Entering zero restores the interest-free result.
