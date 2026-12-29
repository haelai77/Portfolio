/** Four made-up sets of payments on a timeline, and what the rules make of each. */

import { STREAMS } from './writeUpExample'

const FIRST = Date.parse('2026-03-01')
const LAST = Date.parse('2026-12-01')
const TODAY = '2026-11-01' // the example is forecast at the end of 31 October
const TICKS = [
  ['Mar', '2026-03-01'],
  ['May', '2026-05-01'],
  ['Jul', '2026-07-01'],
  ['Sep', '2026-09-01'],
  ['Today', TODAY],
]

/** Where a date falls along the timeline. */
const at = (day: string) => ({ left: `${((Date.parse(day) - FIRST) / (LAST - FIRST)) * 100}%` })

/** "27 Nov". */
const shortDate = (day: string) =>
  new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** One row for each set of payments: its name, the pattern found and its dots. */
const PaymentStreams = () => (
  <div className="streams">
    {STREAMS.map(({ name, rule, paid, next }) => (
      <div key={name} className="streams__row">
        <p>
          <strong>{name}</strong>
          <span>{rule}</span>
          {next ? <span>Next: {shortDate(next)}</span> : null}
        </p>
        <div className="streams__line" aria-hidden="true">
          <b style={at(TODAY)} />
          {paid.map((day) => (
            <i key={day} style={at(day)} data-used={next !== null} />
          ))}
          {next ? <i style={at(next)} data-next /> : null}
        </div>
      </div>
    ))}
    <div className="streams__row" aria-hidden="true">
      <div className="streams__months">
        {TICKS.map(([name, day]) => (
          <span key={name} style={at(day)} data-today={day === TODAY || undefined}>
            {name}
          </span>
        ))}
      </div>
    </div>
  </div>
)

export default PaymentStreams
