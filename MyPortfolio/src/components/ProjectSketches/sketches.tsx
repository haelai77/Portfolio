/** A small pixel drawing of what each project does. Each is drawn for a moment `t`, in frames, so it can play. They share a
 *  160 x 80 grid and take their colours from the theme. */

import { type ReactNode } from 'react'
import Box from './Box'

const WIDE = 160
const TALL = 80

/** PennyPinch: the balance so far, then a forecast with its range. The shape is made up. */
const balance = (t: number) => {
  const now = 20
  return Array.from({ length: WIDE / 4 }, (_, i) => {
    const day = i + Math.floor(t / 2)
    const left = 1 - (day % 15) / 15
    const y = Math.round(58 - left * 34 - Math.sin(day * 2.3) * 3 - Math.sin(day / 9) * 5)
    const spread = Math.round(Math.max(0, i - now) * 0.7)
    const ahead = i > now
    return (
      <g key={i}>
        <Box at={[i * 4, y, 4, TALL - y]} accent={ahead} opacity={0.12} />
        {ahead ? <Box at={[i * 4, y - spread, 4, spread * 2 + 3]} accent opacity={0.22} /> : null}
        <Box at={[i * 4, y, 4, 3]} accent={ahead} opacity={ahead ? 1 : 0.75} />
      </g>
    )
  })
}

/** Gosper's glider gun, which keeps making gliders. */
const GUN = [
  [24, 0], [22, 1], [24, 1], [12, 2], [13, 2], [20, 2], [21, 2], [34, 2], [35, 2], [11, 3], [15, 3], [20, 3], [21, 3], [34, 3], [35, 3],
  [0, 4], [1, 4], [10, 4], [16, 4], [20, 4], [21, 4], [0, 5], [1, 5], [10, 5], [14, 5], [16, 5], [17, 5], [22, 5], [24, 5], [10, 6],
  [16, 6], [24, 6], [11, 7], [15, 7], [12, 8], [13, 8],
]
const CELL = 3
const [COLUMNS, ROWS] = [Math.ceil(WIDE / CELL) + 2, Math.ceil(TALL / CELL) + 2]
const generations = [new Set(GUN.map(([x, y]) => (y + 2) * COLUMNS + x + 8))]

/** The Game of Life after so many turns. Each turn is worked out once and kept. */
function life(turn: number) {
  while (generations.length <= turn) {
    const alive = generations[generations.length - 1]
    const near = new Map<number, number>()
    for (const cell of alive)
      for (const step of [-COLUMNS - 1, -COLUMNS, -COLUMNS + 1, -1, 1, COLUMNS - 1, COLUMNS, COLUMNS + 1]) near.set(cell + step, (near.get(cell + step) ?? 0) + 1)
    const onGrid = (cell: number) => cell >= 0 && cell < COLUMNS * ROWS && cell % COLUMNS > 0 && cell % COLUMNS < COLUMNS - 1
    generations.push(new Set([...near].filter(([cell, n]) => onGrid(cell) && (n === 3 || (n === 2 && alive.has(cell)))).map(([cell]) => cell)))
  }
  return generations[turn]
}

/** The cellular automaton: the Game of Life, with a line where one machine's share of the rows ends and the next one's starts. */
const automaton = (t: number) => (
  <>
    {[18, 36, 54].map((y) => <path key={y} d={`M0 ${y}H${WIDE}`} stroke="var(--text)" strokeDasharray="2 3" opacity="0.3" />)}
    {[...life(75 + (Math.floor(t / 2) % 30))].map((cell) => {
      const [x, y] = [(cell % COLUMNS) * CELL, Math.floor(cell / COLUMNS) * CELL]
      return <Box key={cell} at={[x, y, CELL - 0.5, CELL - 0.5]} accent={y > 34} opacity={y > 34 ? 1 : 0.75} />
    })}
  </>
)

/** How dark the picture of two mountains and a sun is, from 0 to 4. */
const shade = (x: number, y: number) => {
  if (y > 6 + Math.abs(x - 27) * 0.62) return 4
  if (y > 9 + Math.abs(x - 12) * 0.5) return 3
  return Math.hypot(x - 8, y - 4) < 2.6 ? 2 : y > 13 ? 1 : 0
}

/** The picture as rows of same-coloured runs, which is how it's stored. */
const RUNS = Array.from({ length: 20 }, (_, y) => {
  const runs: number[][] = []
  for (let x = 0; x < 40; x++) {
    const last = runs[runs.length - 1]
    if (last?.[3] === shade(x, y)) last[2]++
    else runs.push([x, y, 1, shade(x, y)])
  }
  return runs
}).flat()

/** The image compressor: a picture being drawn a line at a time. */
const drawing = (t: number) => {
  const done = (Math.floor(t / 2) + Math.round(RUNS.length * 0.8)) % (RUNS.length + 12)
  const [x, y, long] = RUNS[Math.min(done, RUNS.length - 1)]
  return (
    <>
      {RUNS.slice(0, done).map(([x, y, long, dark]) => <Box key={`${x} ${y}`} at={[x * 4, y * 4, long * 4, 4]} opacity={0.06 + dark * 0.16} />)}
      <Box at={[x * 4, y * 4, long * 4, 4]} accent />
    </>
  )
}

/** Alzheimer's staging: made-up biomarkers turning abnormal one after another, and a patient's stage moving along them. */
const biomarkers = (t: number) => {
  const now = (t * 2 + 92) % WIDE
  return (
    <>
      {[30, 58, 86, 114].flatMap((onset, marker) =>
        Array.from({ length: WIDE / 4 }, (_, i) => {
          const x = i * 4
          const level = 1 / (1 + Math.exp(-(x - onset) / 7))
          return <Box key={`${marker} ${x}`} at={[x, Math.round((66 - level * 52) / 2) * 2, 4, 3]} accent={x <= now} opacity={x <= now ? 1 - marker * 0.17 : 0.22} />
        }),
      )}
      <Box at={[now, 8, 2, 64]} opacity={0.7} />
    </>
  )
}

export const SKETCHES: Record<string, (t: number) => ReactNode> = {
  pennypinch: balance,
  'distributed-cellular-automaton': automaton,
  'alzheimers-staging': biomarkers,
  'pgm-compression': drawing,
}
