/** The Scotland Yard AI: the rules engine, the search and its pruning, the scoring, and where it goes wrong. The scores and counts
 *  come from running the project's code. */

import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import { BOARD, DETECTIVES, MOVES, MR_X, RISKY, ROADS, SAFE, STATIONS } from './search'
import SearchTree from './SearchTree'
import './ScotlandYard.css'
import info from './info'

const SECTIONS = [
  { id: 'game', title: 'The game' },
  { id: 'search', title: 'Search' },
  { id: 'moves', title: 'Fewer moves' },
  { id: 'scoring', title: 'Scoring' },
  { id: 'hiding', title: 'Hiding' },
  { id: 'limits', title: 'Limits' },
]

/** One turn on the board. */
const Board = () => (
  <figure className="story__figure">
    <svg className="board" viewBox={`0 0 ${BOARD.wide} ${BOARD.tall}`} role="img" aria-label="The game's 199 stations. Mr X has five stations to choose from, and one of them is within a detective's reach.">
      <path d={ROADS} className="board__roads" />
      <path d={STATIONS} className="board__stations" />
      {[...SAFE, RISKY].map(([x, y]) => (
        <path key={x} d={`M${MR_X}L${x} ${y}`} className="board__way" />
      ))}
      {SAFE.map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" className="board__safe" />)}
      <circle cx={RISKY[0]} cy={RISKY[1]} r="9" className="board__risky" />
      {DETECTIVES.map(([x, y]) => <rect key={x} x={x - 9} y={y - 9} width="18" height="18" className="board__detective" />)}
      <circle cx={MR_X[0]} cy={MR_X[1]} r="11" className="board__mrx" />
    </svg>
    <figcaption>
      The opening turn used as the example on this page. Mr X (solid dot) is at station 78 and can reach five stations in one move.
      The dashed one, 77, is next to a detective (squares). Only taxi roads are drawn.
    </figcaption>
  </figure>
)

/** What each of Mr X's moves scores straight away, and after the search. */
const Scores = () => (
  <table className="yard-scores">
    <thead>
      <tr>
        <th scope="col">Move to</th>
        <th scope="col">Distances</th>
        <th scope="col">Free exits</th>
        <th scope="col">Score</th>
        <th scope="col">After search</th>
      </tr>
    </thead>
    <tbody>
      {MOVES.map(({ station, distances, exits, score, value }) => (
        <tr key={station}>
          <th scope="row">{station}</th>
          <td>{distances.join(' + ')}</td>
          <td>{exits}</td>
          <td>{score}</td>
          <td data-best={station === 46 || undefined}>{value}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

const ScotlandYard = () => (
  <ProjectPage info={info}>
    <Board />
    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="game" tabIndex={-1} className="story">
      <h2 className="section-title">The game</h2>
      <p>
        Scotland Yard is a pursuit game on a map of 199 stations. One player, Mr X, moves in secret and shows his position on only 5
        of his 24 turns. Five detectives win by landing on his station. A partner and I wrote the rules engine and an AI that plays
        Mr X, as university coursework. The university supplied the interfaces, the graphical client and the tests.
      </p>
      <p>
        The game state is immutable: making a move returns a new state, so no code can change a position that another part still
        holds. Legal moves are generated from the graph by checking tickets and occupied stations. A double move extends each legal
        single move by a second leg, and needs two tickets if both legs use the same type. Moves are applied with the visitor
        pattern, which gives single and double moves their own handling without type checks, and observers are notified after
        each one.
      </p>
    </section>

    <section id="search" tabIndex={-1} className="story">
      <h2 className="section-title">Search</h2>
      <p>
        The AI uses depth-limited minimax. It searches three plies, where a ply is one side’s turn: Mr X moves, all five detectives
        reply, and Mr X moves again. Each final position is scored. Mr X takes the highest value available to him, and the
        detectives are assumed to choose the reply that leaves him the lowest.
      </p>
      <p>
        The branching factor is the main difficulty. The detectives move as a team, so their options multiply: in this turn
        they have 1,680 combined replies to each of Mr X’s moves. A full search scores 42,672 positions.
      </p>
      <p>
        Alpha-beta pruning avoids most of them. Alpha is the value Mr X is already guaranteed by an earlier branch, and beta is the
        value the detectives can already hold him to in the current one. Once beta is no greater than alpha, the rest of the
        branch cannot improve the result and is skipped. This turn then needs 6,147 scores, 86% fewer.
      </p>
      <figure className="story__figure">
        <SearchTree />
        <figcaption>
          The search for this turn, from left to right, with a few of the replies drawn. Circles hold the value found, and a bar
          marks a cut. Station 79 is rejected after 481 of 1,680 replies, because one of them holds Mr X to 35 and he already
          has 36. Station 46 ties with 61 and is chosen because it was searched later.
        </figcaption>
      </figure>
    </section>

    <section id="moves" tabIndex={-1} className="story">
      <h2 className="section-title">Fewer moves</h2>
      <p>
        Mr X has 187 legal moves in this turn, 175 of them double moves. The AI searches four. Unlike alpha-beta, this is forward
        pruning: moves are removed by rules of thumb before they are searched, so a good one can be lost.
      </p>
      <ul>
        <li>
          <strong>Unsafe stations</strong> next to a detective are removed unless nothing else is left. This also applies at the
          last ply, so it partly covers the detectives’ following turn. It ignores their tickets, so it can reject a safe station.
        </li>
        <li>
          <strong>Double moves</strong> are only generated when at least two detectives are adjacent, or while no safe single move has been
          found. This also saves a limited ticket.
        </li>
        <li>
          <strong>Equivalent tickets</strong> are merged. If a taxi and a bus both reach a station, only one is searched.
        </li>
      </ul>
      <p>
        The search runs on a compact copy of the state, with a location and five ticket counts per player, because thousands are
        created each turn. The map never changes, so all of them share one copy.
      </p>
    </section>

    <section id="scoring" tabIndex={-1} className="story">
      <h2 className="section-title">Scoring</h2>
      <p>A position scores higher when Mr X is far from the detectives and has more ways out:</p>
      <math display="block" className="formula">
        <mi>S</mi><mo>=</mo>
        <munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mn>5</mn></munderover>
        <msub><mi>d</mi><mi>i</mi></msub>
        <mo>+</mo><mi>f</mi><mo>−</mo><mn>1000</mn><mi>b</mi>
      </math>
      <dl className="where">
        <dt>d</dt><dd>stations on the path from Mr X to detective <i>i</i>, counting both ends</dd>
        <dt>f</dt><dd>neighbouring stations that are free</dd>
        <dt>b</dt><dd>neighbouring stations occupied by a detective</dd>
      </dl>
      <p>
        Distances come from a bidirectional breadth-first search, which expands from both players until the two searches meet and
        so visits fewer stations than searching from one side. Wins and losses take the largest and smallest integers.
      </p>
      <Scores />
      <p>
        Station 97 scores 41 before the search, the second highest, but drops to 35 once the detectives’ best reply is taken into
        account. The other scores fall too, by 2 to 6 points.
      </p>
    </section>

    <section id="hiding" tabIndex={-1} className="story">
      <h2 className="section-title">Hiding</h2>
      <p>
        The search has no model of what the detectives know. It assumes they always see Mr X, which is the worst case for him and
        avoids tracking every station where they might believe he is. The cost is caution when he is well hidden.
      </p>
      <p>
        Concealment is handled after the search has chosen a station. If Mr X’s last move was revealed, the AI pays with a secret
        ticket where it can, which hides the type of transport. Otherwise it keeps them. On a double move whose first leg is
        revealed, it uses a secret ticket for the second.
      </p>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>
          <strong>Ties can select a worse move.</strong> A cut branch returns a bound, which may equal the best value while its true value is
          lower, and the AI accepts ties. Over 100 random starting positions, it chose a move worth 1 to 6 points less in 33.
          Requiring a strictly higher value corrected all 33.
        </li>
        <li>
          <strong>Distances are often too long.</strong> The two-sided search stops at a meeting point that is not always on a shortest path. It
          overestimates 61% of station pairs, by 1 to 5 stations.
        </li>
        <li>
          <strong>Running out of time distorts the choice.</strong> The search stops 250 ms before the limit and scores any remaining moves without
          looking ahead. Those scores tend to be higher: station 46 scores 42 before the search and 36 after it.
        </li>
        <li>
          <strong>Double moves are undercharged.</strong> The search deducts the second ticket and the double ticket, but not the first one.
        </li>
        <li>I have no win rate for the AI, so its playing strength is unmeasured.</li>
      </ul>
    </section>
  </ProjectPage>
)

export default ScotlandYard
