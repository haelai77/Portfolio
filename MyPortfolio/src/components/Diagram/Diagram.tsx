/** An architecture diagram: parts in zones, and the links between them. With a route chosen, its parts and links light up and
 *  the rest fades. On phones, where it would be too small to read, the steps are a list instead. */

import type { Link, Part, Plan } from '@utils/diagram'
import { logo } from '@utils/logos'
import PartIcon from './PartIcon'
import './Diagram.css'

const TILE = 60 // the height of every part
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
const Tile = ({ part: { step, name, note, icon, at: [x, y, w, h = TILE] }, lit }: { part: Part; lit: boolean }) => {
  const tall = h > TILE
  const inset = step ? 8 : 14
  const [iconX, iconY] = tall ? [x + w / 2 - 16, y + h / 2 - 46] : [x + inset, y + 14]
  const [textX, textY] = tall ? [x + w / 2, y + h / 2 + 12] : [x + inset + 44, y + 26]
  return (
    <g className="arch__part" data-lit={lit} textAnchor={tall ? 'middle' : 'start'}>
      <rect x={x} y={y} width={w} height={h} rx="9" />
      {step ? (
        <g className="arch__step" textAnchor="middle">
          <circle cx={iconX + 16} cy={iconY + 16} r="15" />
          <text x={iconX + 16} y={iconY + 21.5}>{step}</text>
        </g>
      ) : (
        <PartIcon icon={icon} x={iconX} y={iconY} />
      )}
      <text x={textX} y={textY}>{name}</text>
      <text x={textX} y={textY + 20} className="arch__note">{note}</text>
    </g>
  )
}

type Props = {
  plan: Plan
  /** What it shows, for screen readers. */
  alt: string
  /** The parts to list on a phone, in order. */
  steps: string[]
  route?: { parts: string[]; links: string[] }
}

const Diagram = ({ plan: { size, zones, parts, links, labels }, alt, steps, route }: Props) => (
  <div className="diagram">
    <svg className={`arch ${route ? 'arch--route' : ''}`} viewBox={`0 0 ${size.join(' ')}`} role="img" aria-label={alt}>
      <defs>
        <marker id="arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M1 1L9 5L1 9z" fill="context-stroke" />
        </marker>
      </defs>
      {zones.map(({ name, logo: file, at: [x, y, w, h] }) => (
        <g key={name} className="arch__zone">
          <rect x={x} y={y} width={w} height={h} rx="12" />
          {file ? <image href={logo(file)} x={x + 14} y={y + 11} width="20" height="20" /> : null}
          <text x={x + (file ? 42 : 16)} y={y + 26}>{name}</text>
        </g>
      ))}
      {Object.entries(links).map(([id, { along, bothWays }]) => (
        <path
          key={id}
          className="arch__link"
          data-lit={route?.links.includes(id) ?? false}
          d={path(along)}
          markerEnd="url(#arch-arrow)"
          markerStart={bothWays ? 'url(#arch-arrow)' : undefined}
        />
      ))}
      {Object.entries(parts).map(([id, part]) => (
        <Tile key={id} part={part} lit={route?.parts.includes(id) ?? false} />
      ))}
      {labels.map(({ text, at: [x, y], anchor, links: near }) => (
        <text key={text} className="arch__label" data-lit={near.some((id) => route?.links.includes(id))} x={x} y={y} textAnchor={anchor}>{text}</text>
      ))}
    </svg>
    <ol className="diagram__steps">
      {steps.map((id) => {
        const { name, note, icon } = parts[id]
        return (
          <li key={id}>
            <PartIcon icon={icon} />
            <strong>{name}</strong>
            <span>{note}</span>
          </li>
        )
      })}
    </ol>
  </div>
)

export default Diagram
