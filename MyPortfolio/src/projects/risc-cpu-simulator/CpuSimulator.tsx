/** The CPU simulator: how it implements Tomasulo's algorithm, one program traced through it, and the experiments. Every figure
 *  is from a run of its own code. */

import { Fragment } from 'react'
import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import { ALIASES, BUFFER_SIZES, PREDICTORS, REORDER_BUFFER, STATIONS } from './cpuProgram'
import Chart from '@components/ProjectStories/Chart'
import TimingChart from './TimingChart'
import './CpuSimulator.css'
import info from './info'

const SECTIONS = [
  { id: 'overview', title: 'Overview' },
  { id: 'tomasulo', title: 'Tomasulo’s algorithm' },
  { id: 'trace', title: 'Worked trace' },
  { id: 'memory', title: 'Memory and vectors' },
  { id: 'branches', title: 'Branch prediction' },
  { id: 'results', title: 'Results' },
  { id: 'limits', title: 'Limits' },
]

/** What the simulator prints for cycle 9, without the stages that had nothing to do, and whether the caption is about it. */
const OUTPUT: [line: string, marked?: boolean][] = [
  ["Committed: 0LDI_['P1' '84']_84 dst:P1 result:84"],
  ["Committed: 1LDI_['P2' '7']_7 dst:P2 result:7"],
  ["Can't Commit : 2DIV_['P3' 'P1' 'P2']_None"],
  ["Executing (ALU_0): latency 5, 2DIV_['P3' 'P1' 'P2']_None", true],
  ["Executed (ALU_1): 4ADDI_['P5' 'P1' '1']_None", true],
  ["Dispatched: 5ADDI_['P6' 'P5' '1']_None to ALU", true],
  ['instructions: 2'],
  ['IPC: 0.2222'],
  ['################################# clock: 9'],
]

/** A small table whose first column names each row. */
const Table = ({ title, columns, rows }: { title: string; columns: string[]; rows: string[][] }) => (
  <table className="cpu-table">
    <caption>{title}</caption>
    <thead>
      <tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
    </thead>
    <tbody>
      {rows.map(([name, ...cells]) => (
        <tr key={name}>
          <th scope="row">{name}</th>
          {cells.map((cell, i) => <td key={columns[i + 1]}>{cell}</td>)}
        </tr>
      ))}
    </tbody>
  </table>
)

const CpuSimulator = () => (
  <ProjectPage info={info}>
    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="overview" tabIndex={-1} className="story">
      <h2 className="section-title">Overview</h2>
      <p>
        A superscalar processor handles several instructions per clock cycle, and an out-of-order one lets an instruction run as
        soon as its inputs are ready, even if an earlier one is still waiting. This simulator models both, cycle by cycle, for a
        small RISC instruction set I defined. I wrote it in Python for a university course on computer architecture.
      </p>
      <p>
        The pipeline has seven stages: fetch, decode, issue, dispatch, execute, write result and commit. The width, the number of
        execution units, the reorder buffer size and the branch predictor are all set from the command line, so each can be varied
        on its own.
      </p>
      <figure className="story__figure">
        <TimingChart />
        <figcaption>
          Six instructions from a real run at width&nbsp;4, without the bypass described below. Each thin line runs from fetch to commit, and the thick part is execution. R5 and R6
          don’t depend on the division, so they execute during it, then wait to commit in program order.
        </figcaption>
      </figure>
    </section>

    <section id="tomasulo" tabIndex={-1} className="story">
      <h2 className="section-title">Tomasulo’s algorithm</h2>
      <p>
        Tomasulo’s algorithm schedules instructions by their data dependencies instead of their order in the program. The
        simulator implements it with register renaming and a reorder buffer.
      </p>

      <h3>Register renaming</h3>
      <p>
        At decode, each register an instruction writes is given a free physical register, and a register alias table records the
        mapping. There are 32&nbsp;logical registers and 64&nbsp;physical ones. Two instructions that write the same register then write to
        different places, which removes write-after-write and write-after-read hazards. Only true dependencies remain, where one
        instruction needs another’s result. The matrix squaring benchmark reuses R20 for nine separate products, and renaming is
        what lets those overlap.
      </p>

      <h3>Reservation stations</h3>
      <p>
        At issue, an instruction enters a reservation station and takes a reorder buffer entry. There are 12&nbsp;stations for
        arithmetic, 6 for loads and stores, and 6 for branches. For each operand, the simulator
        checks the physical register, then the reorder buffer, then the results produced in that cycle. If the value is in none of
        them, the station stores the tag of the reorder buffer entry that will produce it. When a unit finishes, it broadcasts its
        result with that tag, and every station waiting on it copies the value in.
      </p>
      <p>
        An optional bypass sends an instruction straight from issue to a free unit when its operands are ready and no other
        instruction is waiting in that group of stations. This saves a cycle.
      </p>

      <h3>Reorder buffer</h3>
      <p>
        Results stay in the reorder buffer until every earlier instruction has committed. Commit then writes the physical
        register or memory, updates a second alias table that holds only committed mappings, and frees the physical register it
        replaces.
      </p>

      <h3>Differences from the original</h3>
      <ul>
        <li>The original has no reorder buffer, so it completes instructions out of order. Here commit is in order, which is what makes speculation recoverable.</li>
        <li>Tags name reorder buffer entries, where the original uses reservation stations.</li>
        <li>Any number of results can be broadcast in a cycle. The original has one common data bus, which units compete for.</li>
      </ul>
    </section>

    <section id="trace" tabIndex={-1} className="story">
      <h2 className="section-title">Worked trace</h2>
      <p>
        This is the same six-instruction program at the point where reordering happens. An addition takes 2&nbsp;cycles, a load 3 and a
        division 7.
      </p>
      <figure className="story__figure">
        <pre className="output cpu-output" tabIndex={0} aria-label="The simulator’s output for cycle 9">
          {OUTPUT.map(([line, marked]) => <Fragment key={line}>{marked ? <mark>{line}</mark> : line}{'\n'}</Fragment>)}
        </pre>
        <figcaption>
          Output for cycle&nbsp;9, without the idle stages, with the lines that show the reordering marked. Instructions are numbered
          from 0. The division (2) is still running when R5
          (4) finishes, and its broadcast lets R6 (5) be dispatched.
        </figcaption>
      </figure>
      <figure className="story__figure">
        <div className="cpu-tables">
          <Table title="Reorder buffer" columns={['Entry', 'Instruction', 'Writes', 'Result', 'State']} rows={REORDER_BUFFER} />
          <Table title="Arithmetic reservation stations" columns={['Instruction', 'Operand 1', 'Operand 2']} rows={STATIONS} />
          <Table title="Register alias tables" columns={['Register', 'Latest', 'Committed']} rows={ALIASES} />
        </div>
        <figcaption>
          The simulator’s state at the end of cycle&nbsp;10. R5 has its result, 85, but can’t commit before the division in rob2. R4 is
          waiting for the tag rob2. R6 has left its station because it is already running. Only R1 and R2 have committed.
        </figcaption>
      </figure>
    </section>

    <section id="memory" tabIndex={-1} className="story">
      <h2 className="section-title">Memory and vectors</h2>
      <p>
        Loads can also run out of order, which is only safe if they never miss an earlier store to the same address. Stores write to
        memory at commit, so the reorder buffer doubles as the store buffer. Before a load runs, it searches back through the
        earlier stores there. If one has the same address, its value is forwarded to the load. If that value, or any earlier
        store’s address, isn’t known yet, the load waits. This is conservative, but a load never has to be undone because of a store.
      </p>
      <p>
        Vector instructions apply one operation to several numbers packed into a 64-bit register, for example four 16-bit
        integers. They include strided loads, which read a matrix column, and a dot product. The 16&nbsp;logical vector registers are
        renamed onto 32&nbsp;physical ones and use the same stations and reorder buffer.
      </p>
    </section>

    <section id="branches" tabIndex={-1} className="story">
      <h2 className="section-title">Branch prediction</h2>
      <p>
        Without prediction, fetch stalls at each conditional branch until it resolves. With it, fetch continues speculatively down
        the predicted path. There are three static predictors, which follow a fixed rule, and two dynamic ones, which use a
        64-entry table of recent branches. The 1-bit version repeats the last outcome, and the 2-bit version needs two wrong
        guesses in a row to change a firm prediction. A branch that isn’t in the table uses the static rule.
      </p>
      <p>
        A misprediction is handled when the branch commits. The reorder buffer, stations and units are cleared, the committed alias
        table replaces the speculative one, and fetch restarts on the other path, with a 2-cycle penalty. Waiting for commit avoids
        saving a copy of the alias table at every branch, but more wrong-path work is done before the error is found.
      </p>
      <Table title="Bubble sort of 10 numbers at width 2, with the bypass" columns={['Predictor', 'Wrong, of 275', 'Cycles']} rows={PREDICTORS} />
      <p>
        Always predicting taken was slower than not predicting at all, because most branches in this program are not taken. The
        2-bit predictor roughly halved the cycles compared with stalling.
      </p>
    </section>

    <section id="results" tabIndex={-1} className="story">
      <h2 className="section-title">Results</h2>
      <p>
        Every experiment, including the one above, uses 4&nbsp;arithmetic, 2&nbsp;load/store and 2&nbsp;branch units. Unless stated otherwise, the
        results below are at width&nbsp;4 with the bypass, the 2-bit predictor and 128&nbsp;reorder buffer entries. Matrix squaring has no
        branches, so the predictor only affects bubble sort. Performance is measured in instructions per cycle (IPC).
      </p>
      <figure className="story__figure">
        <Chart
          x={{ from: 0, to: 32, ticks: [0, 8, 16, 24, 32], title: 'Reorder buffer entries' }}
          y={{ from: 0, to: 1.25, ticks: [0, 0.25, 0.5, 0.75, 1, 1.25], title: 'Instructions per cycle, 3 × 3 matrix squaring' }}
          lines={[{ name: '3 × 3 matrix squaring', color: 'var(--accent)', points: BUFFER_SIZES, dots: true }]}
          alt="Line chart: instructions per cycle rise from 0.43 with 2 entries to 0.87 with 8, 1.05 with 16 and 1.18 with 26, then stay level."
        />
        <figcaption>
          IPC rises from 0.43 with 2&nbsp;entries to 1.18 with 26, then levels off, because the reorder buffer is no longer the
          bottleneck.
        </figcaption>
      </figure>
      <ul>
        <li><strong>Order:</strong> matrix squaring took 55&nbsp;cycles out of order. Executing one instruction at a time in order, without the bypass, it took 157, and without pipelining at all, with one unit of each type, 545.</li>
        <li><strong>Width:</strong> matrix squaring took 88&nbsp;cycles at width&nbsp;1, 60 at width&nbsp;2, 55 at widths&nbsp;3 and 4, and 54 at width&nbsp;8.</li>
        <li><strong>Bypass:</strong> turning it on took matrix squaring from 57&nbsp;cycles to 55, and bubble sort from 1,074 to 1,058. The table above has 1,071 for bubble sort because it is at width&nbsp;2.</li>
        <li><strong>Vectors:</strong> the vector version of matrix squaring took 57&nbsp;cycles, 2 more than the scalar version. Unlike the scalar version, it also writes its input to memory first.</li>
      </ul>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>There is no cache model. Every load takes 3&nbsp;cycles, so real programs would have a lower IPC.</li>
        <li>Broadcasting any number of results per cycle is also optimistic for real hardware.</li>
        <li>The benchmarks are short programs I wrote, so the results may not carry over to larger ones.</li>
        <li>Store forwarding has gaps. A load can read an old value if the earlier store writes a constant or a zero, and loading a vector that has just been stored can crash. The benchmarks here don’t trigger these and give the right answers.</li>
      </ul>
    </section>
  </ProjectPage>
)

export default CpuSimulator
