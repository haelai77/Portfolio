/** The Game of Life in Go: the parallel and distributed versions, halo exchange, fault tolerance and the benchmarks. */

import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import './GameOfLife.css'
import Chart from '@components/ProjectStories/Chart'
import HaloDiagram from './HaloDiagram'
import PlayableSketch from '@components/ProjectStories/PlayableSketch'
import { automaton } from './automaton'
import info from './info'

const SECTIONS = [
  { id: 'parallel', title: 'Parallel version' },
  { id: 'distributed', title: 'Distributed version' },
  { id: 'halo', title: 'Halo exchange' },
  { id: 'faults', title: 'Fault tolerance' },
  { id: 'results', title: 'Results' },
  { id: 'contribution', title: 'My contribution' },
]

/** Seconds for each number of workers from 1 up, from the project's own benchmark files. */
const ONE_COMPUTER = [71.81, 23.43, 20.05, 17.94, 16.87, 15.82, 15.23, 14.74, 14.17, 13.84, 13.56, 13.43, 13.19, 13.01, 12.8, 12.64]
const AWS = [16.1, 14.23, 13.49, 13.03, 13.57, 13.78, 13.6, 14.2]

/** How many times faster than one worker each number of workers is. */
const speedup = (seconds: number[]) => seconds.map((time, i): [number, number] => [i + 1, seconds[0] / time])

/** Bytes of cells sent in one turn of a 512 × 512 board with four workers. A cell is one byte. */
const SENT = [
  ['Broker to workers', '4\u00a0×\u00a0512\u00a0×\u00a0512 = 1,048,576', 'none'],
  ['Workers to broker', '512\u00a0×\u00a0512 = 262,144', 'none'],
  ['Between workers', 'none', '4\u00a0×\u00a02\u00a0×\u00a0512 = 4,096'],
  ['Total', '1,310,720', '4,096'],
]

const GameOfLife = () => (
  <ProjectPage info={info}>
    <PlayableSketch draw={automaton}>
      The dashed lines divide the rows between four workers. Cells change colour below the middle line, where gliders have crossed
      into rows computed by a different worker.
    </PlayableSketch>

    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="parallel" tabIndex={-1} className="story">
      <h2 className="section-title">Parallel version</h2>
      <p>
        The Game of Life is a cellular automaton: every cell on a grid is updated once per turn from the state of its eight
        neighbours. A live cell survives with two or three live neighbours, and a dead cell becomes live with exactly three. Each
        new cell depends only on the previous turn, so the cells within a turn can be computed in parallel.
      </p>
      <p>
        The parallel version divides the rows between goroutines, Go’s lightweight threads. When the rows do not divide evenly,
        the remainder is spread one row each over the first goroutines: 512 rows across 10 goroutines gives two strips of 52 and
        eight of 51.
      </p>
      <p>
        The board is held in shared memory and double-buffered. Goroutines read the current board and each writes only its own
        rows of the next one, so there are no data races on the cells and no locks are needed. A WaitGroup acts as a barrier: the
        main loop waits until every goroutine has finished the turn, then swaps the two buffers.
      </p>
      <p>
        Channels, Go’s message-passing primitive, carry display events, key presses and image data. The main loop checks for key
        presses and a two-second timer between turns only, so live counts, pausing, saving and quitting always act on a complete
        board.
      </p>
    </section>

    <section id="distributed" tabIndex={-1} className="story">
      <h2 className="section-title">Distributed version</h2>
      <p>
        The distributed version consists of a client, a broker and workers, communicating by remote procedure call (RPC). The
        client loads the image and handles key presses, the broker holds the board and runs the turns, and each worker computes
        one strip. The client and the workers communicate only with the broker. On AWS it was configured with up to eight workers.
      </p>
      <p>
        On each turn the broker sends every worker the full board and a range of rows, waits for all the results and assembles the
        next board. This keeps the workers stateless, at the cost of sending far more data than each one needs.
      </p>
      <p>
        Go’s RPC server runs each call in its own goroutine, so a request for the live count could otherwise read the board during
        an update. The request is passed to the turn loop through a channel instead. The loop hands over the board and waits for
        the count to finish before it starts the next turn.
      </p>
    </section>

    <section id="halo" tabIndex={-1} className="story">
      <h2 className="section-title">Halo exchange</h2>
      <p>
        A worker needs only one row above its strip and one below to compute it. These rows are its halo. On a separate branch,
        workers keep their strips between turns and exchange halo rows directly with their neighbours, without going through the
        broker.
      </p>
      <figure className="story__figure">
        <HaloDiagram />
        <figcaption>
          Message order for one turn with four workers. The coloured row is the one being sent. The board wraps around, so
          workers 1 and 4 are also neighbours.
        </figcaption>
      </figure>
      <p>
        If every worker waited to receive a row before sending one, the exchange would deadlock. One worker is therefore
        designated to start each turn, and the others send when a row arrives. Each send runs in its own goroutine, so a worker
        can acknowledge a row without waiting for the rest of the ring.
      </p>
      <table className="sent">
        <thead>
          <tr>
            <th scope="col">Cell data per turn, in bytes (4 workers)</th>
            <th scope="col">Full board</th>
            <th scope="col">Halo exchange</th>
          </tr>
        </thead>
        <tbody>
          {SENT.map(([what, board, halo]) => (
            <tr key={what}>
              <th scope="row">{what}</th>
              <td>{board}</td>
              <td>{halo}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        For four workers, halo exchange sends 320 times less cell data per turn. The figures exclude overhead: Go’s encoding adds
        3 bytes per row, and each call has a small header. The strips are also sent once at the start and collected for each live
        count.
      </p>
      <p>
        This branch is incomplete. It does not support pausing, saving or quitting. When the rows do not divide evenly, the split
        is wrong: with three workers, one row is assigned twice. The final strips are also joined in the wrong order, so the live
        count is correct but the cell positions are not.
      </p>
    </section>

    <section id="faults" tabIndex={-1} className="story">
      <h2 className="section-title">Fault tolerance</h2>
      <p>
        A third branch adds fault tolerance for workers, based on the full-board version. Because the broker holds the last
        complete board, a failed turn can be recomputed from it. With halo exchange, a worker’s strip exists only on that worker
        and would be lost with it.
      </p>
      <ul>
        <li><strong>Worker unavailable at the start:</strong> it is skipped, and the board is divided between the rest.</li>
        <li>
          <strong>Worker fails during a turn:</strong> the broker discards the partial result, divides the board between the
          remaining workers and recomputes the turn. The failed attempt is still counted, so the run ends one turn short.
        </li>
        <li>
          <strong>Last remaining worker fails:</strong> this is not detected. The broker treats the turn as successful and
          continues with an out-of-date board.
        </li>
        <li>
          <strong>Worker hangs with its connection open:</strong> the broker waits indefinitely, because the calls have no
          timeout.
        </li>
        <li><strong>Broker or client fails:</strong> the run is lost, as there are no checkpoints to restart from.</li>
      </ul>
    </section>

    <section id="results" tabIndex={-1} className="story">
      <h2 className="section-title">Results</h2>
      <p>
        Both versions were benchmarked on a 512&nbsp;×&nbsp;512 board. On one computer, 1,000 turns took 71.8 seconds with one
        goroutine and 12.6 with 16, the fastest. On AWS, the run took 16.1 seconds with one worker and 13.0 with four, the fastest.
        The number of turns in the AWS runs was not recorded.
      </p>
      <figure className="story__figure">
        <Chart
          x={{ from: 1, to: 16, ticks: [1, 4, 8, 12, 16], title: 'Workers (goroutines or AWS machines)' }}
          y={{ from: 0, to: 8, ticks: [0, 2, 4, 6, 8], unit: '×', title: 'Speedup over one worker' }}
          lines={[
            { name: 'Ideal', color: 'var(--text-muted)', points: [[1, 1], [8, 8]], label: [4.2, 7], dashed: true },
            { name: 'One computer', color: 'var(--accent)', points: speedup(ONE_COMPUTER), label: [9, 6.3], dots: true },
            { name: 'AWS', color: 'var(--chart-chronos)', points: speedup(AWS), label: [8.6, 1.13], dots: true },
          ]}
          alt="Line chart of speedup against workers. On one computer it jumps to 3.1 with two goroutines, is 4.0 with four and levels off at 5.7 with 16. On AWS it peaks at 1.2 with four workers and is 1.1 with eight. Ideal speedup equals the number of workers."
        />
        <figcaption>
          Speedup is the time with one worker divided by the time with several. The ideal line continues beyond the chart. On one
          computer, the speedup is above ideal with two and three goroutines, then flattens well below it. On AWS, it never exceeds
          1.24.
        </figcaption>
      </figure>
      <p>
        On one computer, increasing from 2 to 16 goroutines gave a speedup of only 1.9. Go had 12 logical processors available, so
        beyond 12 the goroutines shared them. The CPU profile shows a larger cost: 62% of processor time was spent growing slices,
        Go’s resizable arrays. The neighbour count builds two of these for every cell on every turn, which could be replaced with
        index arithmetic.
      </p>
      <p>
        The second goroutine gave a speedup of 3.1, more than the ideal of 2. One possible cause is the event channel, which is
        unbuffered in the benchmark: each cell that changes blocks its goroutine until the event is received. A single goroutine
        stops all computation each time, while with several the others continue. This is unconfirmed, and unlikely to be the whole
        explanation: the broker version run locally went from 5.1 to 2.1 seconds with a second worker, and its workers do not use
        that channel.
      </p>
      <p>
        On AWS, each additional worker requires another copy of the board per turn, and every turn waits for the slowest reply.
        This is the likely reason that the run time stops improving after four workers, but communication time was not measured
        separately.
      </p>
      <p>
        The AWS timings appear to be from the full-board version. The halo version detects completion only at a two-second poll,
        which is inconsistent with the times recorded. I have no timings for halo exchange. It sends much less data, but its
        messages pass around the ring in sequence, so latency per turn grows with the number of workers.
      </p>
    </section>

    <section id="contribution" tabIndex={-1} className="story">
      <h2 className="section-title">My contribution</h2>
      <p>
        This was university coursework completed in a pair. I wrote most of the parallel version and most of the halo exchange. My
        partner wrote most of the broker-based version, including the AWS setup and fault tolerance, and ran the benchmarks. We
        both worked on the live counts and key presses.
      </p>
    </section>
  </ProjectPage>
)

export default GameOfLife
