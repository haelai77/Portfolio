import { memo } from 'react'
import { money } from '@utils/pennypinch/money'
import type { Row } from './ForecastChart'

const DAY_MS = 86_400_000
const MAX_ROWS = 70 // zoomed further out than this, every nth day

type Props = { rows: Row[]; asOf: string; currency: string; from: number; to: number }

/** The days in view as a table: what the chart says, for screen readers and the chat, which can't
 *  read a drawing. Memoised on whole days, so panning doesn't redraw it every frame. */
const ChartTable = memo(({ rows, asOf, currency, from, to }: Props) => {
  const inView = rows.filter((r) => r.x >= from && r.x <= to)
  const step = Math.ceil(inView.length / MAX_ROWS)
  const amount = (v?: number) => (v === undefined ? '' : money(v, currency))
  return (
    <div className="sr-only">
      <table>
        <caption>Balance chart, the days in view{step > 1 ? ` (every ${step} days)` : ''}</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Actual</th>
            <th>Rules forecast</th>
            <th>Chronos-2 forecast</th>
          </tr>
        </thead>
        <tbody>
          {inView.filter((_, i) => i % step === 0).map((r) => (
            <tr key={r.x}>
              <th>{new Date(Date.parse(asOf) + r.x * DAY_MS).toISOString().slice(0, 10)}</th>
              <td>{amount(r.actual)}</td>
              <td>{amount(r.rules)}</td>
              <td>{amount(r.chronos)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
})

export default ChartTable
