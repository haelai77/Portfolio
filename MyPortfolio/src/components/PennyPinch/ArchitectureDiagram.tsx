/** How PennyPinch's parts connect. With a route chosen, its parts and links light up and the rest fades. */

import { logo } from '@utils/logos'
import { LABELS, LINKS, PARTS, ZONES, type Link, type Part, type Route } from '@utils/pennypinch/howItsBuilt'
import PartIcon from './PartIcon'

const TILE = 76 // the height of every part
const BEND = 10 // how round the links' corners are

/** The line along a link's points, with its corners rounded. */
function path(along: Link['along']): string {
  /** The point BEND short of corner `b`, on the way from `a`. */
  const before = (a: number[], b: number[]) => {
    const long = Math.hypot(a[0] - b[0], a[1] - b[1])
    const r = Math.min(BEND, long / 2) / long
    return [b[0] + (a[0] - b[0]) * r, b[1] + (a[1] - b[1]) * r]
  }
  const corners = along.slice(1, -1).map((b, i) => `L${before(along[i], b)}Q${b} ${before(along[i + 2], b)}`)
  return `M${along[0]}${corners.join('')}L${along[along.length - 1]}`
}

/** One part: its icon, name and note. They sit in a row, or one above another in a tall part. */
const Tile = ({ part: { name, note, icon, at: [x, y, w, h = TILE] }, lit }: { part: Part; lit: boolean }) => {
  const tall = h > TILE
  const [iconX, iconY] = tall ? [x + w / 2 - 16, y + h / 2 - 46] : [x + 14, y + 22]
  const [textX, textY] = tall ? [x + w / 2, y + h / 2 + 12] : [x + 58, y + 33]
  return (
    <g className="arch__part" data-lit={lit} textAnchor={tall ? 'middle' : 'start'}>
      <rect x={x} y={y} width={w} height={h} rx="9" />
      <PartIcon icon={icon} x={iconX} y={iconY} />
      <text x={textX} y={textY}>{name}</text>
      <text x={textX} y={textY + 21} className="arch__note">{note}</text>
    </g>
  )
}

const ArchitectureDiagram = ({ route }: { route?: Route }) => (
  <svg
    className={`arch ${route ? 'arch--route' : ''}`}
    viewBox="0 -4 1200 700"
    role="img"
    aria-label="Diagram: this page reaches the API on an Oracle Cloud VM through Cloudflare, and the API uses a Postgres database on Neon. The parts of each route are listed below."
  >
    <defs>
      <marker id="arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
        <path d="M1 1L9 5L1 9z" fill="context-stroke" />
      </marker>
    </defs>
    {ZONES.map(({ name, logo: file, at: [x, y, w, h] }) => (
      <g key={name} className="arch__zone">
        <rect x={x} y={y} width={w} height={h} rx="12" />
        {file ? <image href={logo(file)} x={x + 14} y={y + 11} width="20" height="20" /> : null}
        <text x={x + (file ? 42 : 16)} y={y + 26}>{name}</text>
      </g>
    ))}
    {Object.entries(LINKS).map(([id, { along, bothWays }]) => (
      <path
        key={id}
        className="arch__link"
        data-lit={route?.links.includes(id) ?? false}
        d={path(along)}
        markerEnd="url(#arch-arrow)"
        markerStart={bothWays ? 'url(#arch-arrow)' : undefined}
      />
    ))}
    {Object.entries(PARTS).map(([id, part]) => (
      <Tile key={id} part={part} lit={route?.parts.includes(id) ?? false} />
    ))}
    {LABELS.map(({ text, at: [x, y], anchor, links }) => (
      <text key={text} className="arch__label" data-lit={links.some((id) => route?.links.includes(id))} x={x} y={y} textAnchor={anchor}>{text}</text>
    ))}
  </svg>
)

export default ArchitectureDiagram
