/** A small line chart: lines named where they end or peak, a few ticks, and nothing else. The words are HTML, so they stay the
 *  same size however wide the chart is. */

import './Chart.css'

type Point = [x: number, y: number]
type Line = { name: string; color: string; points: Point[]; /** Where its name goes, in the chart's own units. A line on its own can go without. */ label?: Point; /** Mark each point that was measured. */ dots?: boolean; dashed?: boolean }
type Axis = { from: number; to: number; ticks: number[]; title: string; unit?: string }
type Props = { x: Axis; y: Axis; lines: Line[]; alt: string }

/** How far along an axis a value is, in percent. */
const along = ({ from, to }: Axis, value: number) => ((value - from) / (to - from)) * 100

/** A line's colour beside its name, dashed if the line is. */
const swatch = (color: string, dashed?: boolean) =>
  dashed ? `repeating-linear-gradient(90deg, ${color} 0 5px, transparent 5px 7px)` : color

const Chart = ({ x, y, lines, alt }: Props) => (
  <div className="chart" role="img" aria-label={alt}>
    <p className="chart__title">{y.title}</p>
    {lines.length > 1 ? (
      <p className="chart__key">
        {lines.map(({ name, color, dashed }) => <span key={name}><i style={{ background: swatch(color, dashed) }} />{name}</span>)}
      </p>
    ) : null}
    <div className="chart__plot">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {y.ticks.map((tick) => <path key={tick} className="chart__grid" d={`M0 ${100 - along(y, tick)}H100`} />)}
        {lines.map(({ name, color, points, dashed }) => (
          <path key={name} stroke={color} strokeDasharray={dashed ? '5 4' : undefined} d={`M${points.map(([px, py]) => `${along(x, px).toFixed(2)} ${(100 - along(y, py)).toFixed(2)}`).join('L')}`} />
        ))}
        {lines.filter(({ dots }) => dots).map(({ name, color, points }) => (
          <path key={name} className="chart__dots" stroke={color} d={points.map(([px, py]) => `M${along(x, px).toFixed(2)} ${(100 - along(y, py)).toFixed(2)}h0`).join('')} />
        ))}
      </svg>
      {y.ticks.map((tick) => <span key={tick} className="chart__y" style={{ bottom: `${along(y, tick)}%` }}>{tick}{y.unit}</span>)}
      {x.ticks.map((tick) => <span key={tick} className="chart__x" style={{ left: `${along(x, tick)}%` }}>{tick}</span>)}
      {lines.map(({ name, color, label, dashed }) => label && (
        <span key={name} className="chart__name" style={{ left: `${along(x, label[0])}%`, bottom: `${along(y, label[1])}%` }}>
          <i style={{ background: swatch(color, dashed) }} />
          {name}
        </span>
      ))}
    </div>
    <p className="chart__title chart__title--x">{x.title}</p>
  </div>
)

export default Chart
