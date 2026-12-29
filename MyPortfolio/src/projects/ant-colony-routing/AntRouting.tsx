/** The car routing model: how cars warn each other, how each picks its road, and how a genetic algorithm tuned that. The method
 *  and results are from my dissertation. */

import { useState } from 'react'
import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import { FITNESS, GENES, GRIDLOCK, joinsQueue } from './results'
import moving from './images/ant-cars-moving.webp'
import still from './images/ant-cars.webp'
import Chart from '@components/ProjectStories/Chart'
import './AntRouting.css'
import info from './info'

const SECTIONS = [
  { id: 'idea', title: 'Approach' },
  { id: 'choosing', title: 'Choosing a road' },
  { id: 'evolving', title: 'Genetic algorithm' },
  { id: 'results', title: 'Results' },
  { id: 'limits', title: 'Limits' },
]

/** Warnings from none to 2, a twentieth apart. */
const WARNINGS = Array.from({ length: 41 }, (_, i) => i / 20)

/** The simulation, running. It starts on its own unless the visitor has asked for less movement. */
const City = () => {
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <figure className="story__figure shot playable">
      <img src={playing ? moving : still} alt="A grid of two-lane roads with small green squares moving along them and short orange queues" width="1200" height="624" />
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Stop' : 'Play'}</button>
      <figcaption>
        Part of the city, 160 steps of a real run. Green squares are cars, and orange ones carry a high pheromone level. Blue and red squares are entrances and exits.
      </figcaption>
    </figure>
  )
}

/** One generation, as settings: two parents, the child that takes the middle of one of them, and a change to it. */
const Crossover = () => {
  const [first, second] = [GENES.map(({ start }) => start), GENES.map(({ best }) => best)]
  const child = first.map((gene, i) => (i === 2 || i === 3 ? second[i] : gene))
  const changed = child.map((gene, i) => (i === 4 ? '10.3' : gene))
  const rows = [['Parent A', first], ['Parent B', second], ['Child', child], ['Mutated', changed]] as const
  return (
    <div className="genes">
      <table>
        <thead>
          <tr>
            <td />
            {GENES.map(({ name }) => <th key={name} scope="col">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, genes]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {genes.map((gene, i) => {
                const fromB = name === 'Parent B' || (name !== 'Parent A' && (i === 2 || i === 3))
                return <td key={GENES[i].name} data-from={fromB ? 'b' : 'a'} data-changed={(name === 'Mutated' && i === 4) || undefined}>{gene}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const AntRouting = () => (
  <ProjectPage info={info}>
    <City />
    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="idea" tabIndex={-1} className="story">
      <h2 className="section-title">Approach</h2>
      <p>
        In ant colony optimisation, ants leave a pheromone that draws other ants down the same path. This project inverts it:
        pheromone marks congestion, and cars steer away from it. Routing is fully decentralised, as each car only communicates
        with the cars directly around it.
      </p>
      <p>
        A car’s pheromone level rises by 1 for every time step it is blocked. At each step it passes a share of that to the car
        behind, and 10% of the remainder evaporates. Along a queue, the signal travels back towards the previous junction, where
        approaching cars read it and choose a route.
      </p>
      <p>
        The city is a 100 × 100 grid of cells with 25 junctions. Cars arrive at random, at a rate I call the density: the average
        number entering per step. There are three types of car, each extending the last:
      </p>
      <ul>
        <li><strong>Basic</strong> cars only take shortest paths, and use pheromone to choose between them.</li>
        <li><strong>Signalling</strong> cars commit to a turn before the junction and share it, so a waiting car can enter as soon as the space ahead is free.</li>
        <li><strong>Detouring</strong> cars may also leave the shortest path, weighing pheromone against the extra distance.</li>
      </ul>
    </section>

    <section id="choosing" tabIndex={-1} className="story">
      <h2 className="section-title">Choosing a road</h2>
      <p>At a junction, a detouring car assigns each exit a weight and samples from the normalised weights:</p>
      <math display="block" className="formula">
        <msub><mi>w</mi><mi>n</mi></msub><mo>=</mo>
        <mfrac>
          <mn>1</mn>
          <msup>
            <mrow><mo>(</mo><mn>1</mn><mo>+</mo><mi>b</mi><msub><mi>x</mi><mi>n</mi></msub><mo>+</mo><mi>c</mi><msub><mi>d</mi><mi>n</mi></msub><mo>)</mo></mrow>
            <mi>α</mi>
          </msup>
        </mfrac>
      </math>
      <math display="block" className="formula">
        <msub><mi>P</mi><mi>n</mi></msub><mo>=</mo>
        <mfrac>
          <msub><mi>w</mi><mi>n</mi></msub>
          <mrow><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>w</mi><mi>i</mi></msub></mrow>
        </mfrac>
      </math>
      <dl className="where">
        <dt>x</dt><dd>pheromone detected on that road</dd>
        <dt>d</dt><dd>distance left to the destination through it</dd>
        <dt>b, c</dt><dd>weights for pheromone and distance</dd>
        <dt>α</dt><dd>how strongly the best road is preferred</dd>
      </dl>
      <p>
        The choice is probabilistic so that cars spread out. If every car took the single best road, they would all converge on it
        and move the congestion there.
      </p>
    </section>

    <section id="evolving" tabIndex={-1} className="story">
      <h2 className="section-title">Genetic algorithm</h2>
      <p>
        Detouring has five parameters that interact, and the only way to evaluate a combination is to run the simulation. The
        result is noisy and has no gradient, and a grid search with 10 values per parameter would take 100,000 runs. I used a
        genetic algorithm instead, with a population of 20 over 100 generations. Each individual is a genome of five real
        numbers. The first population is made of copies of the starting genome below, each with random mutations applied:
      </p>
      <table className="genes__list">
        <thead>
          <tr><th scope="col">Gene</th><th scope="col">Start</th><th scope="col">Best found</th></tr>
        </thead>
        <tbody>
          {GENES.map(({ name, does, start, best }) => (
            <tr key={name}><th scope="row">{name}<span>{does}</span></th><td>{start}</td><td>{best}</td></tr>
          ))}
        </tbody>
      </table>

      <h3>Fitness function</h3>
      <p>Each genome is evaluated in its own simulation of 6,000 time steps. The 20 run in parallel on the university’s supercomputer.</p>
      <math display="block" className="formula">
        <mi>fitness</mi><mo>=</mo>
        <mfrac>
          <mn>1</mn>
          <mrow><mi>average delay</mi><mo>+</mo><mi>steps lost to gridlock</mi></mrow>
        </mfrac>
      </math>
      <p>
        Delay is averaged over the last 1,000 steps, once traffic has reached equilibrium. The gridlock term separates genomes
        that would otherwise all count as failures: gridlock at step 5,000 still scores higher than gridlock at step 2,000, so
        there is something to select on in the early generations.
      </p>

      <h3>Selection and crossover</h3>
      <p>
        Parents are chosen by tournament selection: a few genomes are drawn at random and the fittest becomes a parent. I chose it
        over roulette wheel selection because it depends on rank, not on the size of the score. One simulation run is a noisy
        estimate, and an unusually lucky one would otherwise dominate the next generation. Parents are combined with two-point
        crossover, which swaps a contiguous block of genes and so tends to keep dependent genes together.
      </p>
      <figure className="story__figure">
        <Crossover />
        <figcaption>
          Worked example using the initial genome as parent A and the best one found as parent B. The child inherits both weights
          from B, and then its alpha mutates.
        </figcaption>
      </figure>

      <h3>Mutation and elitism</h3>
      <p>
        Each gene mutates with probability 1/5, so on average once per child, by adding Gaussian noise. The standard deviation
        depends on the gene: 0.05 for the two proportions, and 3 for the two weights, which had the widest range to explore. Crossover
        alone only recombines values already in the population, so mutation is what lets it leave a local optimum.
      </p>
      <p>
        The algorithm is generational: the whole population is replaced each time, apart from one elite that passes through
        unchanged. I kept only one to avoid converging too early on its descendants.
      </p>

      <h3>Convergence</h3>
      <figure className="story__figure">
        <Chart
          x={{ from: 0, to: 100, ticks: [0, 25, 50, 75, 100], title: 'Generation' }}
          y={{ from: 0, to: 0.05, ticks: [0, 0.01, 0.02, 0.03, 0.04, 0.05], title: 'Best fitness in each generation' }}
          lines={[{ name: 'Best of 20', color: 'var(--accent)', points: FITNESS.map((f, i) => [i + 1, f / 10_000]) }]}
          alt="Line chart: the best fitness jumps about near 0.01 for five generations, climbs steeply to 0.04 by generation 10, then levels off around 0.045."
        />
        <figcaption>
          Fitness rises sharply between generations 5 and 10, then plateaus at about 0.045. Without gridlock, a fitness of 0.01
          is an average delay of 100 steps and 0.05 is 20. The best score can fall even with elitism, because the elite is
          evaluated again in each generation on new random traffic. Values were traced from the graph in my dissertation.
        </figcaption>
      </figure>
      <p>
        I initialised the distance weight at 10 times the pheromone weight, expecting cars to wander otherwise. The algorithm
        reversed it: the pheromone weight ended up 8.8 times larger, so one unit of pheromone is worth a detour of about 9 cells.
        It also found a much lower spread, so cars keep more of their own pheromone, and nearly tripled alpha.
      </p>
      <figure className="story__figure">
        <Chart
          x={{ from: 0, to: 2, ticks: [0, 0.5, 1, 1.5, 2], title: 'Pheromone on that road' }}
          y={{ from: 0, to: 60, ticks: [0, 20, 40, 60], unit: '%', title: 'Probability of choosing the congested road' }}
          lines={[
            { name: 'Initial genome', color: 'var(--text-muted)', points: WARNINGS.map((w) => [w, joinsQueue(w, 1, 10, 10)]), label: [1.2, 55] },
            { name: 'Best genome', color: 'var(--accent)', points: WARNINGS.map((w) => [w, joinsQueue(w, 11.532, 1.305, 28.683)]), label: [0.6, 16] },
          ]}
          alt="Line chart: with the starting settings the chance stays near 50% whatever the warning. With the evolved ones it falls from 50% to 12% at a warning of 0.5 and 2% at 1."
        />
        <figcaption>
          Two roads of equal length, both 60 cells from the destination, with pheromone on one of them. Calculated from the weight
          formula. With the initial genome, pheromone had almost no effect on the choice.
        </figcaption>
      </figure>
    </section>

    <section id="results" tabIndex={-1} className="story">
      <h2 className="section-title">Results</h2>
      <p>
        I increased density in steps of 0.1 until nearly every simulation reached gridlock, with 1,000 runs of up to 20,000 time
        steps at each density. Gridlock is defined as no car reaching its destination for 500 steps.
      </p>
      <figure className="story__figure">
        <Chart
          x={{ from: 2.3, to: 4.4, ticks: [2.5, 3, 3.5, 4], title: 'Density (average cars entering per step)' }}
          y={{ from: 0, to: 100, ticks: [0, 25, 50, 75, 100], unit: '%', title: 'Runs that ended in gridlock' }}
          lines={[
            { name: 'Basic', color: 'var(--text-muted)', points: GRIDLOCK.basic, dots: true, label: [2.52, 60] },
            { name: 'Signalling', color: 'var(--chart-chronos)', points: GRIDLOCK.signalling, dots: true, label: [3.17, 60] },
            { name: 'Detouring', color: 'var(--accent)', points: GRIDLOCK.detouring, dots: true, label: [3.72, 30] },
          ]}
          alt="Line chart: basic cars go from no gridlock to always gridlocked between 2.6 and 3.1 cars a step, signalling cars between 3.4 and 3.9, and detouring cars between 4.0 and 4.3."
        />
        <figcaption>A curve further to the right means the network carried more traffic before gridlock. All three use pheromone, and detouring uses
          the evolved parameters. Basic and signalling values were read from my dissertation’s graphs, to within about 1%.</figcaption>
      </figure>
      <p>
        At a density of 4.1, detouring cars gridlocked in 4% of runs, while basic cars gridlocked in every run from 3.1. Signalling
        with pheromone reached gridlock at a density 0.2 higher than signalling without it.
      </p>
      <p>
        Two results went against expectations. Choosing a turn early without signalling it performed worse than the basic car, and
        pheromone slightly increased the basic cars’ average delay even though it made gridlock less frequent.
      </p>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>Detouring degrades abruptly: gridlock goes from 4% to 87% of runs between densities 4.1 and 4.2, which suggests the network is close to its capacity.</li>
        <li>Each genome was evaluated on a single stochastic run. Averaging several would give a better fitness estimate at a higher cost.</li>
        <li>Parameters were evolved on one uniform grid, so they may not transfer to a real road network.</li>
        <li>The simulation has no human drivers, accidents or weather.</li>
      </ul>
    </section>
  </ProjectPage>
)

export default AntRouting
