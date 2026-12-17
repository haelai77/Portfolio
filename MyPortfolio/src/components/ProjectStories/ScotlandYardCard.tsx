/** The picture for the Scotland Yard card, twice as wide as it is tall: the pruned search tree of one real turn. Each dot is about
 *  240 of the detectives' replies, and the faded ones were cut. */

import { MOVES, REPLIES } from '@utils/scotlandYard'

const DOTS = 7
const BEST = 46
const ROOT = { x: 150, y: 20 }
const [MOVE_Y, DOT_Y] = [68, 130]

/** One of Mr X's moves: its value, and its replies as dots. */
const Branch = ({ at, move: { station, value, searched } }: { at: number; move: (typeof MOVES)[number] }) => {
  const x = 39 + at * 74
  const seen = Math.round((searched / REPLIES) * DOTS)
  const color = station === BEST ? 'var(--accent)' : 'var(--text-muted)'
  const middle = x + ((seen + DOTS) / 2 - DOTS / 2) * 5 // halfway down the gap between the last searched dot and the cut ones
  return (
    <g>
      <path d={`M${ROOT.x} ${ROOT.y}L${x} ${MOVE_Y}`} stroke={color} strokeWidth={station === BEST ? 3 : 1.5} />
      {Array.from({ length: DOTS }, (_, i) => {
        const dot = x + (i - (DOTS - 1) / 2) * 10
        const cut = i >= seen
        return (
          <g key={i} opacity={cut ? 0.35 : 1}>
            <path d={`M${x} ${MOVE_Y}L${dot} ${DOT_Y}`} stroke={color} strokeWidth="1.25" strokeDasharray={cut ? '3 3' : undefined} />
            <circle cx={dot} cy={DOT_Y} r="3.5" fill={color} />
          </g>
        )
      })}
      {seen < DOTS ? <path d={`M${middle - 4 - (DOTS - seen) * 2} 103L${middle + 4 + (DOTS - seen) * 2} 97`} stroke="var(--accent)" strokeWidth="3.5" /> : null}
      <circle cx={x} cy={MOVE_Y} r="15" fill={station === BEST ? 'var(--accent)' : 'var(--bg)'} stroke={color} strokeWidth="1.5" />
      <text x={x} y={MOVE_Y + 5.5} textAnchor="middle" fontSize="16" fontWeight="600" fill={station === BEST ? 'var(--on-accent)' : 'var(--text)'}>{value}</text>
    </g>
  )
}

const ScotlandYardCard = () => (
  <svg viewBox="0 0 300 150" width="100%" style={{ display: 'block' }} fill="none" aria-hidden="true">
    {MOVES.map((move, at) => <Branch key={move.station} at={at} move={move} />)}
    <circle cx={ROOT.x} cy={ROOT.y} r="9" fill="var(--accent)" />
  </svg>
)

export default ScotlandYardCard
