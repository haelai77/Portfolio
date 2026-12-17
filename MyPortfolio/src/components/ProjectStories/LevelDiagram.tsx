/** Level 2 of Cyber Snail twice: as the text in the level file, and as the squares that text becomes. */

const LEVEL = ['#########', '#Sp###pD#', '##@###@##', '##pp@pp##', '#########']
const CELL = 40
const VIEW = `0 0 ${LEVEL[0].length * CELL} ${LEVEL.length * CELL}`

/** Where each slide ends, as [column, row]: right, down, right, up, right. */
const STOPS = [[2, 1], [2, 3], [6, 3], [6, 1], [7, 1]]

/** The middle of a column or row. */
const middle = (index: number) => (index + 0.5) * CELL

const SQUARES = LEVEL.flatMap((row, y) => [...row].map((character, x) => ({ character, x, y })))

/** The squares that hold this character. */
const squaresOf = (wanted: string) => SQUARES.filter(({ character }) => character === wanted)

const ROUTE = `M${[[1, 1], ...STOPS].map(([x, y]) => `${middle(x)} ${middle(y)}`).join('L')}`

const LevelDiagram = () => (
  <div className="snail-level">
    <svg viewBox={VIEW} role="img" aria-label={`The level as five lines of text: ${LEVEL.join(', ')}`}>
      {SQUARES.map(({ character, x, y }) => (
        <text key={`${x},${y}`} className={'#p'.includes(character) ? 'snail-level__plain' : undefined} x={middle(x)} y={middle(y) + 7}>
          {character}
        </text>
      ))}
    </svg>
    <svg
      viewBox={VIEW}
      role="img"
      aria-label="The same level drawn as squares. Five slides reach the exit: right, down, right, up and right. They pass over all three coins."
    >
      {squaresOf('#').map(({ x, y }) => (
        <rect key={`${x},${y}`} className="snail-level__wall" x={x * CELL + 1} y={y * CELL + 1} width={CELL - 2} height={CELL - 2} />
      ))}
      <path className="snail-level__route" d={ROUTE} />
      {squaresOf('@').map(({ x, y }) => (
        <circle key={`${x},${y}`} className="snail-level__coin" cx={middle(x)} cy={middle(y)} r="7" />
      ))}
      {squaresOf('S').map(({ x, y }) => (
        <circle key="start" className="snail-level__start" cx={middle(x)} cy={middle(y)} r="10" />
      ))}
      {squaresOf('D').map(({ x, y }) => (
        <rect key="exit" className="snail-level__exit" x={x * CELL + 1} y={y * CELL + 1} width={CELL - 2} height={CELL - 2} />
      ))}
      {STOPS.map(([x, y], i) => (
        <g key={i} className={i === STOPS.length - 1 ? 'snail-level__last' : 'snail-level__stop'}>
          <circle cx={middle(x)} cy={middle(y)} r="13" />
          <text x={middle(x)} y={middle(y) + 5.5}>{i + 1}</text>
        </g>
      ))}
      <text className="snail-level__label" x={middle(1)} y={middle(0) + 5}>start</text>
      <text className="snail-level__label" x={middle(7)} y={middle(0) + 5}>exit</text>
    </svg>
  </div>
)

export default LevelDiagram
