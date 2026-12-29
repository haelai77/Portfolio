/** The Game of Life’s drawing. */

import Box from '@components/ProjectSketches/Box'
import { TALL, WIDE } from '@components/ProjectSketches/grid'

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
export const automaton = (t: number) => (
  <>
    {[18, 36, 54].map((y) => <path key={y} d={`M0 ${y}H${WIDE}`} stroke="var(--text)" strokeDasharray="2 3" opacity="0.3" />)}
    {[...life(75 + (Math.floor(t / 2) % 30))].map((cell) => {
      const [x, y] = [(cell % COLUMNS) * CELL, Math.floor(cell / COLUMNS) * CELL]
      return <Box key={cell} at={[x, y, CELL - 0.5, CELL - 0.5]} accent={y > 34} opacity={y > 34 ? 1 : 0.75} />
    })}
  </>
)
