/** Part of the search tree for one real turn: Mr X's moves, some of the detectives' replies, and where alpha-beta cut it. The
 *  values, the order and the cuts were recorded from the project's code. */

import { REPLIES } from '@utils/scotlandYard'

const ROOT = { x: 416, y: 36 }
const [MOVE_Y, REPLY_Y, SCORE_Y] = [148, 290, 398]

/** A reply by the detectives: which one it was, its value, and the scores below it where they are drawn. */
type Reply = { x: number; nth: string; value: string; scores?: { from: number; values: number[] }; notes?: string[]; best?: boolean }
type Move = { x: number; station: number; alpha: string; value: string; best?: boolean; /** Its name goes on the left, clear of the branch above. */ left?: boolean; replies: Reply[]; cut?: { x: number; skipped: number } }

const LOWEST = ['lowest of', `all ${REPLIES.toLocaleString('en-GB')}`]

const MOVES: Move[] = [
  {
    x: 130, station: 97, alpha: '−∞', value: '35', left: true,
    replies: [
      { x: 60, nth: '1st', value: '38', scores: { from: 21, values: [38, 37, 38, 36] } },
      { x: 146, nth: '2nd', value: '≥39', scores: { from: 132, values: [39] } },
      { x: 222, nth: '513th', value: '35', notes: LOWEST },
    ],
  },
  { x: 302, station: 61, alpha: '35', value: '36', replies: [{ x: 302, nth: '513th', value: '36', notes: LOWEST }] },
  {
    x: 440, station: 46, alpha: '36', value: '≤36', best: true, cut: { x: 530, skipped: 231 },
    replies: [
      { x: 382, nth: '1st', value: '38' },
      { x: 428, nth: '963rd', value: '37' },
      { x: 478, nth: '1,449th', value: '36', notes: ['β 36 ≤ α 36'], best: true },
    ],
  },
  {
    x: 660, station: 79, alpha: '36', value: '≤35', cut: { x: 774, skipped: 1199 },
    replies: [
      { x: 590, nth: '1st', value: '39' },
      { x: 636, nth: '89th', value: '37' },
      { x: 692, nth: '481st', value: '35', scores: { from: 614, values: [35, 35, 33, 35, 34, 35, 34] } },
    ],
  },
]

/** A branch that was never searched: faded, with a bar across it. */
const CutBranch = ({ from: [x1, y1], to: [x2, y2] }: { from: number[]; to: number[] }) => {
  const [dx, dy] = [x2 - x1, y2 - y1]
  const size = 11 / Math.hypot(dx, dy)
  const [x, y] = [x1 + dx * 0.5, y1 + dy * 0.5]
  return (
    <>
      <path className="tree__skipped" d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path className="tree__cut" d={`M${x - dy * size} ${y + dx * size}L${x + dy * size} ${y - dx * size}`} />
    </>
  )
}

/** Lines of text under each other, centred. */
const Lines = ({ x, y, lines, className = 'tree__note' }: { x: number; y: number; lines: string[]; className?: string }) =>
  lines.map((line, i) => <text key={line} className={className} x={x} y={y + i * 17}>{line}</text>)

/** A position in the tree, with its value in it. */
const Node = ({ x, y, r, value, best }: { x: number; y: number; r: number; value: string; best?: boolean }) => (
  <g className={best ? 'tree__node tree__node--best' : 'tree__node'}>
    <circle cx={x} cy={y} r={r} />
    <text x={x} y={y + 5}>{value}</text>
  </g>
)

/** A reply, and the scores of Mr X's next moves below it. */
const ReplyNode = ({ reply: { x, nth, value, scores, notes, best } }: { reply: Reply }) => (
  <>
    {scores?.values.map((score, i) => {
      const at = scores.from + i * 26
      return (
        <g key={at}>
          <path className="tree__branch" d={`M${x} ${REPLY_Y + 40}L${at} ${SCORE_Y - 16}`} />
          <text x={at} y={SCORE_Y}>{score}</text>
        </g>
      )
    })}
    <Node x={x} y={REPLY_Y} r={17} value={value} best={best} />
    <text className="tree__note" x={x} y={REPLY_Y + 35}>{nth}</text>
    {notes ? <Lines x={x} y={REPLY_Y + 58} lines={notes} /> : null}
  </>
)

/** One of Mr X's moves, the replies drawn for it, and the ones that were cut. */
const MoveBranch = ({ move: { x, station, alpha, value, best, left, replies, cut } }: { move: Move }) => (
  <>
    <path className={best ? 'tree__branch tree__branch--best' : 'tree__branch'} d={`M${ROOT.x} ${ROOT.y}L${x} ${MOVE_Y}`} />
    {replies.map((reply) => (
      <path key={reply.x} className={reply.best ? 'tree__branch tree__branch--best' : 'tree__branch'} d={`M${x} ${MOVE_Y}L${reply.x} ${REPLY_Y}`} />
    ))}
    {cut ? (
      <>
        <CutBranch from={[x, MOVE_Y]} to={[cut.x, REPLY_Y - 18]} />
        <Lines x={cut.x} y={REPLY_Y} lines={[cut.skipped.toLocaleString('en-GB'), 'skipped']} />
      </>
    ) : null}
    <Node x={x} y={MOVE_Y} r={22} value={value} best={best} />
    <g className={left ? 'tree__left' : undefined}>
      <text className="tree__side" x={x + (left ? -29 : 29)} y={MOVE_Y - 3}>to {station}</text>
      <text className="tree__side tree__note" x={x + (left ? -29 : 29)} y={MOVE_Y + 14}>α = {alpha}</text>
    </g>
    {replies.map((reply) => <ReplyNode key={reply.x} reply={reply} />)}
  </>
)

const SearchTree = () => (
  <div className="tree" role="region" aria-label="Search tree" tabIndex={0}>
    <svg
      viewBox="0 0 832 440"
      role="img"
      aria-label="Search tree. Moving to station 97 is worth 35 and to 61 is worth 36, each after all 1,680 replies. For station 46, reply 1,449 scores 36, equal to alpha, so the last 231 replies are cut. For station 79, reply 481 scores 35, below alpha of 36, so the last 1,199 are cut. Station 77 is never searched. The AI moves to 46."
    >
      <path className="tree__skipped" d={`M${ROOT.x} ${ROOT.y}L796 ${MOVE_Y - 16}`} />
      <circle className="tree__unsafe" cx="796" cy={MOVE_Y} r="16" />
      <Lines x={796} y={MOVE_Y + 36} lines={['77: unsafe']} />
      {MOVES.map((move) => <MoveBranch key={move.station} move={move} />)}
      <Node {...ROOT} r={22} value="36" best />

      {/* Under the 2nd reply to 97, the first score is already too high for the detectives to allow. */}
      <CutBranch from={[146, REPLY_Y + 40]} to={[172, SCORE_Y - 12]} />
      <Lines x={152} y={SCORE_Y + 20} lines={['39 ≥ β 38,', '3 skipped']} />
      <Lines x={692} y={SCORE_Y + 20} lines={['β 35 ≤ α 36']} />

      <text className="tree__side" x="0" y={ROOT.y - 4}>Mr X moves:</text>
      <text className="tree__side tree__note" x="0" y={ROOT.y + 14}>the highest counts</text>
      <text className="tree__side" x="0" y="98">Detectives reply:</text>
      <text className="tree__side tree__note" x="0" y="116">the lowest counts</text>
      <text className="tree__side" x="0" y="206">Mr X again:</text>
      <text className="tree__side tree__note" x="0" y="224">the highest</text>
    </svg>
  </div>
)

export default SearchTree
