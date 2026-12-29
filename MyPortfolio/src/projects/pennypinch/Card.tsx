/** PennyPinch's chart, small: the same lines and colours as ForecastChart, without its axes, hovering or chart library. It's drawn
 *  from the public preview, which has the shape of the balance and no amounts. */

import { useEffect, useState } from 'react'
import { loadPreview, type Preview, type PreviewLine } from './data/api'
import Sketch from '@components/ProjectSketches/Sketch'
import { balance } from './balance'

const HISTORY_SHOWN = 30
const WIDE = 600
const TALL = 300
const TOP = 64 // clear of the legend
const BOTTOM = 24

type Shape = NonNullable<Preview['forecast']>

/** The chart of a balance's shape. */
const chart = ({ start, history, rules, chronos }: Shape) => {
  const past = [...history.slice(-HISTORY_SHOWN), start]
  const now = past.length - 1
  const lines = [{ name: 'rules', ...rules }, ...(chronos ? [{ name: 'chronos', ...chronos }] : [])]
  const values = [...past, ...lines.flatMap(({ balance, low, high }) => [...balance, ...low, ...high])].filter((v) => v !== null)
  const [min, max] = [Math.min(...values), Math.max(...values)]
  /** A path through values a day apart, the first on day `from`. */
  const path = (points: number[], from: number) =>
    points.map((v, i) => {
      const x = ((from + i) / (now + rules.balance.length)) * WIDE
      const y = TALL - BOTTOM - ((v - min) / (max - min || 1)) * (TALL - TOP - BOTTOM)
      return `${x.toFixed(1)} ${y.toFixed(1)}`
    })
  /** The range around a line: out along the top and back along the bottom. */
  const range = ({ balance, low, high }: PreviewLine) => {
    const up = path([start, ...high.map((v, i) => v ?? balance[i])], now)
    const down = path([start, ...low.map((v, i) => v ?? balance[i])], now)
    return `M${[...up, ...down.reverse()].join('L')}Z`
  }
  const [today] = path([start], now)[0].split(' ')

  return (
    <svg viewBox={`0 0 ${WIDE} ${TALL}`}>
      <defs>
        <linearGradient id="card-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-actual)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--chart-actual)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0 ${TOP + (i * (TALL - TOP - BOTTOM)) / 3}H${WIDE}`} stroke="var(--border)" />
      ))}
      <path d={`M${today} ${TOP - 8}V${TALL}`} stroke="var(--border-strong)" strokeDasharray="4 4" />
      <path d={`M${path(past, 0).join('L')}V${TALL}H0Z`} fill="url(#card-fade)" />
      {lines.map((line) => (
        <path key={line.name} d={range(line)} fill={`var(--chart-${line.name})`} fillOpacity="0.1" stroke={`var(--chart-${line.name})`} strokeOpacity="0.3" />
      ))}
      <path d={`M${path(past, 0).join('L')}`} fill="none" stroke="var(--chart-actual)" strokeWidth="2.5" strokeLinejoin="round" />
      {lines.map(({ name, balance }) => (
        <path key={name} d={`M${path([start, ...balance], now).join('L')}`} fill="none" stroke={`var(--chart-${name})`} strokeWidth="2.5" strokeLinejoin="round" />
      ))}
    </svg>
  )
}

const ForecastCard = () => {
  // undefined while it loads, null if there's nothing to draw
  const [shape, setShape] = useState<Shape | null>()

  useEffect(() => {
    loadPreview().then(({ forecast }) => setShape(forecast), () => setShape(null))
  }, [])

  if (shape === null) return <Sketch draw={balance} playing={false} />
  return (
    <div className="forecast-card">
      <p>
        {['Actual', 'Rules', 'Chronos-2'].map((name) => (
          <span key={name}>
            <i style={{ background: `var(--chart-${name.split('-')[0].toLowerCase()})` }} />
            {name}
          </span>
        ))}
      </p>
      {shape ? chart(shape) : null}
    </div>
  )
}

export default ForecastCard
