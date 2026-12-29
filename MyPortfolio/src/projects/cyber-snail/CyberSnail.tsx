/** Cyber Snail: how its levels, sliding and hazard bars work, which parts were Leo's, and what is weak in the code. */

import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import level from './images/cyber-snail.webp'
import './CyberSnail.css'
import LevelDiagram from './LevelDiagram'
import Shot from '@components/ProjectStories/Shot'
import info from './info'

const SECTIONS = [
  { id: 'game', title: 'The game' },
  { id: 'levels', title: 'Levels and movement' },
  { id: 'bars', title: 'Hazard bars' },
  { id: 'limitations', title: 'Limits' },
]

/** What each character in the level file turns into. */
const CHARACTERS = [
  ['#', 'Wall'],
  ['p', 'Empty path'],
  ['S', 'Snail’s starting position'],
  ['@', 'Coin'],
  ['D', 'Exit'],
  ['0 to 9', 'Static hazard, always lethal'],
  ['Other capitals', 'Hazard bar, lethal on a timer'],
]

const SECONDS = [0.5, 1, 1.5, 2, 2.5]
const REFRESH_RATES = [60, 144]

/** A bar's red value, out of 255, this long into its cycle. The game adds half a step each frame. */
const redAfter = (seconds: number, framesPerSecond: number) => Math.floor((seconds * framesPerSecond) / 2)

const CyberSnail = () => (
  <ProjectPage info={info}>
    <Shot src={level} alt="A level with brick walls, a snail, two coins, dark red bars and a green exit" size={[1920, 872]}>
      Level 5. Bright red squares are static hazards, dark red squares are timed hazard bars, and the green square is the exit.
    </Shot>

    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="game" tabIndex={-1} className="story">
      <h2 className="section-title">The game</h2>
      <p>
        Cyber Snail is a puzzle game in which the snail slides in a straight line until it reaches a wall. The player has to find
        a sequence of slides that stops on the exit. There are 11 levels, and dying restarts the game from the first.
      </p>
      <p>
        Four of us built it in 36 hours for the University of Bristol Computer Science Society’s 2022 game jam. I wrote about half
        of the level code, including the file parsing, as well as the hazard bars and the collision check for static hazards.
      </p>
      <p>
        It is written in JavaScript and drawn on an HTML canvas. The game loop uses <code>requestAnimationFrame</code>, which runs
        a function before each screen refresh. Each frame reads the pressed keys, updates the hazards, then moves and draws the
        snail. A finite state machine, from a small library, controls the menu, game, death and win screens.
      </p>
    </section>

    <section id="levels" tabIndex={-1} className="story">
      <h2 className="section-title">Levels and movement</h2>
      <p>
        All levels are stored in one text file, separated by lines of dashes, with one character per grid square. This meant that
        levels could be added or changed without touching the code.
      </p>
      <figure className="story__figure">
        <LevelDiagram />
        <figcaption>
          Level 2 as it is stored, and redrawn from that text. The numbers mark where each of the five slides ends, and the rings are coins.
        </figcaption>
      </figure>
      <table className="snail-table">
        <thead>
          <tr>
            <th scope="col">In the file</th>
            <th scope="col">In the game</th>
          </tr>
        </thead>
        <tbody>
          {CHARACTERS.map(([character, becomes]) => (
            <tr key={character}>
              <th scope="row">{character}</th>
              <td>{becomes}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The loader creates an object for each character and stores it in a two-dimensional array. The square size is the largest
        that fits the level on a 1920 × 1080 canvas, which ranges from 274 pixels in level 1 to 30 in level 11.
      </p>
      <p>
        Each slide is resolved within a single frame. A loop steps through the array until the next square is a wall, collecting
        coins and checking for static hazards at each step. The drawn position then follows, covering half of the remaining
        distance every frame. Because collisions are checked on the grid and not on the drawn position, the snail can’t pass
        through a wall or a static hazard between frames.
      </p>
      <p>The exit and the hazard bars are only checked where the snail stops, so it can slide over both without any effect.</p>
    </section>

    <section id="bars" tabIndex={-1} className="story">
      <h2 className="section-title">Hazard bars</h2>
      <p>
        A hazard bar gets brighter over a fixed cycle to warn the player. When the cycle ends, the bar kills a snail that is
        stationary on it and resets to black. It is lethal for one frame, which is about 17 ms on a 60 Hz screen.
      </p>
      <p>
        The cycle length is chosen at random between 1 and 4 seconds for each letter, and kept until the page is reloaded. Bars
        with the same letter are synchronised. The code supports several groups, but our levels only use the letter A.
      </p>
      <p>
        The cycle is timed in milliseconds, but the red value increases by 0.5 per frame. The brightness of the warning therefore
        depends on the screen’s refresh rate:
      </p>
      <figure className="story__figure">
        <table className="snail-table snail-reds">
          <thead>
            <tr>
              <th scope="col">Screen</th>
              {SECONDS.map((seconds) => <th key={seconds} scope="col">{seconds} s</th>)}
            </tr>
          </thead>
          <tbody>
            {REFRESH_RATES.map((rate) => (
              <tr key={rate}>
                <th scope="row">{rate} Hz</th>
                {SECONDS.map((seconds) => {
                  const red = redAfter(seconds, rate)
                  // Under 16 the colour code is a digit short, so the game never uses it.
                  return red < 16 ? <td key={seconds}>none</td> : <td key={seconds} style={{ background: `rgb(${red} 0 0)`, color: '#fff' }}>{red}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption>
          Red value, from 0 to 255, at points in a 3-second cycle, calculated from the code. At 60 Hz the bar only reaches about
          90 before it becomes lethal. At 144 Hz it reaches about 215.
        </figcaption>
      </figure>
      <p>
        The missing value at 0.5 seconds is caused by a bug in my code. A canvas colour needs two hexadecimal digits for red, but
        values below 16 are written with one. The browser ignores the invalid colour and fills the bar with the previous one,
        which is often transparent.
      </p>
    </section>

    <section id="limitations" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>
          The shop is an empty screen, and the health and corruption labels show no values. Coins are counted but can’t be spent.
        </li>
        <li>
          The time between frames is calculated but never used. Scaling the colour and animation updates by it would make them
          independent of the refresh rate.
        </li>
        <li>Uncollected coins carry over into the next level, because the list of coins is only cleared when the game restarts.</li>
        <li>Each wall creates a new image object every time it is drawn. Level 11 has 302 walls, so it creates 302 per frame.</li>
        <li>
          The loader doesn’t validate the level file. An unrecognised character is skipped, which moves the collisions for the rest
          of that row one square to the left of where they are drawn.
        </li>
        <li>There are no automated tests.</li>
      </ul>
    </section>
  </ProjectPage>
)

export default CyberSnail
