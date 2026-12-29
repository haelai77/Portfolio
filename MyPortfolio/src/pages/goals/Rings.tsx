/** My progress, as a ring for each kind of thing I count. Only I can open them. */

import type { Ring } from './api'
import { percent, ringTone, standing } from './wording'

const ROUND = 2 * Math.PI * 27

const Dial = ({ ring: { done, total, share, expected } }: { ring: Ring }) => (
  <span className="goals-dial">
    <svg viewBox="0 0 64 64" fill="none" strokeWidth="7" aria-hidden="true">
      <circle className="goals-dial__track" cx="32" cy="32" r="27" />
      <circle
        className="goals-dial__arc"
        cx="32"
        cy="32"
        r="27"
        strokeLinecap={share && share < 1 ? 'round' : 'butt'} // round ends would show as a dot at nought
        strokeDasharray={`${(share ?? 0) * ROUND} ${ROUND}`}
        transform="rotate(-90 32 32)"
      />
      {expected ? <path className="goals-dial__notch" d="M32 .5v9" transform={`rotate(${360 * expected} 32 32)`} /> : null}
    </svg>
    <b>{total !== null ? `${done}/${total}` : share === null ? '–' : percent(share)}</b>
  </span>
)

type RingsProps = { rings: Ring[]; open: number | undefined; onOpen?: (ring: number) => void }

const Rings = ({ rings, open, onOpen }: RingsProps) => (
  <section className="goals-rings" aria-label="How I’m doing">
    {rings.map((ring, i) => {
      const about = {
        className: 'goals-ring',
        'data-tone': ringTone(ring, i),
        'aria-label': `${ring.name}: ${[standing(ring), ring.note].filter(Boolean).join(', ')}`,
      }
      const inside = <><Dial ring={ring} /><span>{ring.name}</span></>
      return onOpen ? (
        <button key={i} {...about} aria-pressed={open === i} onClick={() => onOpen(i)}>{inside}</button>
      ) : (
        <div key={i} {...about} role="img">{inside}</div>
      )
    })}
  </section>
)

export default Rings
