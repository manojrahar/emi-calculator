import React, { useState } from 'react'

const amountDigits = new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 21 })

export default function InputField({
  id, label, value, onChange, unit, error, min, max, step = 'any',
  sliderValue, onSlide, sliderMin, sliderMax, sliderStep, formatLimit, children,
}) {
  // A typed value may extend the slider. Hold its endpoints still during a drag.
  const [activeBounds, setActiveBounds] = useState(null)
  const validValue = !error && Number.isFinite(sliderValue)
  const low = Math.min(sliderMin, validValue ? sliderValue : sliderMin)
  const high = Math.max(sliderMax, validValue ? sliderValue : sliderMax)
  const [from, to] = activeBounds ?? [low, high]
  const position = validValue ? sliderValue : from
  const progress = (position - from) / (to - from) * 100
  const ticks = (position - from) / sliderStep
  const onTick = Math.abs(ticks - Math.round(ticks)) < 1e-7

  return (
    <div className="field">
      <div className="field-heading">
        <label htmlFor={id}>{label}</label>
        {children}
      </div>
      <div className={'number-box' + (error ? ' invalid' : '')}>
        {unit === '₹' && <span aria-hidden="true">{unit}</span>}
        <div className={'entry' + (unit === '₹' && validValue ? ' grouped' : '')}>
          <input id={id} type="number" inputMode="decimal" required
            min={min} max={max} step={step} value={value}
            onChange={event => onChange(event.target.value)}
            aria-label={label + ' (' + unit + ')'}
            aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : undefined} />
          {unit === '₹' && validValue && (
            <span className="grouped-value" aria-hidden="true">{amountDigits.format(sliderValue)}</span>
          )}
        </div>
        {unit !== '₹' && <span aria-hidden="true">{unit}</span>}
      </div>
      {error && <p className="error" id={id + '-error'}>{error}</p>}
      <input className="slider" type="range" aria-label={label + ' slider'}
        aria-valuetext={validValue ? formatLimit(position) : 'Choose a value'}
        min={from} max={to} step={onTick ? sliderStep : 'any'} value={position}
        style={{ '--progress': progress + '%' }}
        onFocus={() => setActiveBounds([low, high])}
        onBlur={() => setActiveBounds(null)}
        onChange={event => onSlide(Number(event.target.value))} />
      <div className="range-limits" aria-hidden="true">
        <span>{formatLimit(from)}</span><span>{formatLimit(to)}</span>
      </div>
    </div>
  )
}
