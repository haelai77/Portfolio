/** Pixel pictures of what to press in the fishing game: the left mouse button or the space bar, or a finger on a touch screen. */

import { memo } from 'react'

export type Down = 'pointer' | 'key' | '' // what is being held down

const TOUCH = window.matchMedia('(hover: none)').matches

/* k outline, w body, s its shade, g gold for the part to press, G its shade. */
const HUES: Record<string, string> = { k: '#1b282c', w: '#f6eedc', s: '#cdbd9c', g: '#f3c04b', G: '#c98f2a' }

const MOUSE = [
  '......k....',
  '.....k.....',
  '...kkkkk...',
  '.kkggkwwkk.',
  '.kgggkwwwk.',
  'kggggswwwwk',
  'kggggswwwwk',
  'kggggkwwwwk',
  'kGGGGkssssk',
  'kkkkkkkkkkk',
  'kwwwwwwwwwk',
  'kwwwwwwwwwk',
  'kwwwwwwwwsk',
  'kwwwwwwwssk',
  '.kwwwwwssk.',
  '.kkssssskk.',
  '...kkkkk...',
]

const HAND = [
  'g..gg..g...',
  '.g....g....',
  '...kk......',
  '..kwwk.....',
  '..kwwk.....',
  '..kwwk.....',
  '..kwwkkk...',
  '..kwwkwwkk.',
  'kkkwwkwwkwk',
  'kwkwwwwwwwk',
  'kwwwwwwwwwk',
  '.kwwwwwwwwk',
  '.kwwwwwwwsk',
  '..kwwwwwssk',
  '..kwwwwssk.',
  '...kkkkkkk.',
]

const WORD = ['.kk.kk...k...kk.kkk', 'k...k.k.k.k.k...k..', '.k..kk..kkk.k...kk.', '..k.k...k.k.k...k..', 'kk..k...k.k..kk.kkk']

/** The space bar. Pressed, it sinks until its front edge is out of sight. */
function bar(pressed: boolean) {
  const row = (fill: string) => `k${fill.repeat(31)}k`,
    end = `.${'k'.repeat(31)}.`,
    word = WORD.map((line) => `kgggggg${line.replaceAll('.', 'g')}ggggggk`),
    face = [end, row('g'), row('g'), ...word, row('g'), row('g')]
  return pressed ? [...Array(3).fill('.'), ...face, end] : [...face, ...Array(3).fill(row('G')), end]
}

/** A picture from rows of pixels. While it's `pressed` its gold is in shade. */
const Pixels = ({ rows, pressed }: { rows: string[]; pressed: boolean }) => {
  const wide = rows.at(-1)!.length
  const path = (hue: string) => rows.flatMap((row, y) => [...row].map((c, x) => (c === hue ? `M${x} ${y}h1v1h-1z` : ''))).join('')
  return (
    <svg viewBox={`0 0 ${wide} ${rows.length}`} style={{ '--wide': wide } as React.CSSProperties} shapeRendering="crispEdges">
      {Object.entries(HUES).map(([hue, colour]) => (
        <path key={hue} d={path(hue)} fill={pressed && hue === 'g' ? HUES.G : colour} />
      ))}
    </svg>
  )
}

/** What to press. Grey until it's `time` to hold. The game draws itself again on every frame, and this only when it changes. */
const Controls = memo(({ time, down }: { time: boolean; down: Down }) => (
  <div className={`fishing-keys ${time ? 'time' : ''}`} aria-hidden="true">
    <Pixels rows={TOUCH ? HAND : MOUSE} pressed={down === 'pointer'} />
    {!TOUCH && (
      <>
        or
        <Pixels rows={bar(down === 'key')} pressed={down === 'key'} />
      </>
    )}
  </div>
))

export default Controls
