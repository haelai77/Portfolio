/** The forecast made from the example's payments: a line that drifts down, steps at each payment, and its 80% range. */

import { BALANCE, HIGH, LOW } from './writeUpExample'

const DAYS = BALANCE.length - 1
const TOP = 2600
const BOTTOM = -300

/** How far down the plot an amount sits, in percent. */
const down = (pounds: number) => ((TOP - pounds) / (TOP - BOTTOM)) * 100

/** How far across the plot a day sits, in percent. */
const across = (day: number) => (day / DAYS) * 100

/** Daily amounts as the points of an SVG line. */
const points = (amounts: number[]) => amounts.map((pounds, day) => `${across(day)},${down(pounds)}`)

/** What moves the line: the words, the point on the line they describe, and where they go, each as a day and an amount. */
const NOTES = [
  { text: 'Rent −£800', step: [2.37, 1250], at: [4, 1250], side: 'right' },
  { text: 'Gym −£40', step: [8.5, 585], at: [8.5, 180], side: 'below' },
  { text: 'Everyday −£23 a day', step: [18, 345], at: [18, 830], side: 'above' },
  { text: 'Pay +£2,000', step: [26.63, 1400], at: [25, 1400], side: 'left' },
]

const ForecastExample = () => (
  <div
    className="example"
    role="img"
    aria-label="Line chart of a made-up balance. It starts at £1,600 on 31 October, drops by £800 for rent on 3 November and £40 for the gym on 9 November, and falls about £23 a day in between. It is lowest on 26 November at £161, with a range from −£188 to £421, then rises by £2,000 on payday, 27 November, and ends at £2,069."
  >
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      {[0, 1000, 2000].map((pounds) => (
        <path key={pounds} className="example__grid" d={`M0 ${down(pounds)}H100`} data-zero={pounds === 0} />
      ))}
      <polygon className="example__range" points={[...points(HIGH), ...points(LOW).reverse()].join(' ')} />
      <polyline className="example__line" points={points(BALANCE).join(' ')} />
      {NOTES.map(({ text, step, at }) => (
        <path key={text} className="example__leader" d={`M${across(step[0])} ${down(step[1])}L${across(at[0])} ${down(at[1])}`} />
      ))}
    </svg>
    {[0, 1000, 2000].map((pounds) => (
      <span key={pounds} className="example__pounds" style={{ top: `${down(pounds)}%` }}>
        £{pounds.toLocaleString('en-GB')}
      </span>
    ))}
    {NOTES.map(({ text, at: [day, pounds], side }) => (
      <span key={text} className="example__note" data-side={side} style={{ left: `${across(day)}%`, top: `${down(pounds)}%` }}>
        {text}
      </span>
    ))}
    <p className="example__days">
      <span>31 Oct</span>
      <span>15 Nov</span>
      <span>30 Nov</span>
    </p>
  </div>
)

export default ForecastExample
