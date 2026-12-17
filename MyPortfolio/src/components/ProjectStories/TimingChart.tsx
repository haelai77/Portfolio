/** When each instruction of a short program is fetched, runs and commits on the CPU simulator. Also the project's card picture. */

import { CYCLES, PROGRAM } from '@utils/cpuProgram'
import './TimingChart.css'

/** Where a span of cycles sits along the chart. */
const span = (from: number, to: number) => ({ left: `${((from - 1) / CYCLES) * 100}%`, width: `${((to - from + 1) / CYCLES) * 100}%` })

const TimingChart = () => (
  <dl className="cycles">
    {PROGRAM.map(([text, fetched, starts, ends, commits]) => (
      <div key={text}>
        <dt>{text}</dt>
        <dd>
          <i style={span(fetched, commits)} />
          <b style={span(starts, ends)} />
          <span className="sr-only">
            Fetched in cycle {fetched}, runs from {starts} to {ends}, commits in {commits}
          </span>
        </dd>
      </div>
    ))}
    <div className="cycles__scale" aria-hidden="true">
      <dt>Cycle</dt>
      <dd>{[1, 6, 12, 18].map((cycle) => <span key={cycle} style={span(cycle, cycle)}>{cycle}</span>)}</dd>
    </div>
  </dl>
)

export default TimingChart
