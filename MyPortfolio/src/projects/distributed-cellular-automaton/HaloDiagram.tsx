/** One turn of the halo exchange with four workers: bottom rows go down the ring, then top rows come back up. */

const STRIP = { x: 20, width: 190, height: 52, step: 78, top: 26 }
const WORKERS = [1, 2, 3, 4]
const MIDDLE = STRIP.x + STRIP.width / 2

/** The top of a worker's strip. */
const topOf = (worker: number) => STRIP.top + (worker - 1) * STRIP.step

const PHASES = [
  {
    title: 'Phase 1: bottom rows sent down',
    edge: STRIP.height - 7,
    notes: ['rows 0 to 127', 'rows 128 to 255', 'rows 256 to 383', 'rows 384 to 511 (starts)'],
    wrap: 'M115 312V328H246V10H115V23',
    wrapStep: 1,
    steps: [2, 3, 4], // the message leaving workers 1, 2 and 3
    alt: 'Worker 4 starts by sending its bottom row round to worker 1. Then 1 sends its bottom row to 2, 2 to 3, and 3 to 4.',
  },
  {
    title: 'Phase 2: top rows sent up',
    edge: 0,
    notes: ['computes after 7', 'computes after 6', 'computes after 5', 'computes after 8'],
    wrap: 'M115 26V10H246V328H115V315',
    wrapStep: 8,
    steps: [7, 6, 5], // the message arriving at workers 1, 2 and 3
    alt: 'Worker 4 sends its top row up to 3, 3 to 2, 2 to 1, and 1 round to 4. Each worker computes its strip once this row arrives, so worker 4 is last.',
  },
]

/** One phase: the four strips, the row each one sends, and the messages in order. */
const Phase = ({ phase: { title, edge, notes, wrap, wrapStep, steps, alt } }: { phase: (typeof PHASES)[number] }) => (
  <div>
    <p className="halo__title">{title}</p>
    <svg viewBox="0 0 290 338" role="img" aria-label={alt}>
      {WORKERS.map((worker, i) => (
        <g key={worker}>
          <rect className="halo__strip" x={STRIP.x} y={topOf(worker)} width={STRIP.width} height={STRIP.height} />
          <rect className="halo__row" x={STRIP.x} y={topOf(worker) + edge} width={STRIP.width} height="7" />
          <text x={MIDDLE} y={topOf(worker) + 24}>Worker {worker}</text>
          <text className="halo__note" x={MIDDLE} y={topOf(worker) + 40}>{notes[i]}</text>
        </g>
      ))}
      {steps.map((step, i) => {
        const [from, to] = [topOf(i + 1) + STRIP.height + 2, topOf(i + 2) - 2]
        return (
          <g key={step}>
            <path className="halo__send" d={edge ? `M${MIDDLE} ${from}V${to}` : `M${MIDDLE} ${to}V${from}`} />
            <text x={MIDDLE + 16} y={(from + to) / 2 + 5}>{step}</text>
          </g>
        )
      })}
      <path className="halo__send" d={wrap} />
      <text x="262" y="174">{wrapStep}</text>
    </svg>
  </div>
)

const HaloDiagram = () => (
  <div className="halo">
    <svg className="halo__defs" aria-hidden="true">
      <marker id="halo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
        <path d="M1 1L9 5L1 9z" />
      </marker>
    </svg>
    {PHASES.map((phase) => <Phase key={phase.title} phase={phase} />)}
  </div>
)

export default HaloDiagram
