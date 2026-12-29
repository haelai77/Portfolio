/** This website, front end and back end: how pages are found and loaded, how the landscape is painted, how the API is reached and
 *  guarded, and what the chat can do. */

import { Link } from 'react-router-dom'
import { SectionIndex } from '@components/index'
import Diagram from '@components/Diagram/Diagram'
import { THEMES } from '@components/Landscape/themes'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import { PENNYPINCH } from '@utils/pages'
import { CODE, ENDPOINTS, PERIODS, PLAN, STEPS, USES } from './siteFacts'
import info from './info'
import './ThisWebsite.css'

const SECTIONS = [
  { id: 'overview', title: 'Overview' },
  { id: 'front-end', title: 'Front end' },
  { id: 'landscape', title: 'Landscape and themes' },
  { id: 'back-end', title: 'Back end' },
  { id: 'chat', title: 'The chat' },
  { id: 'deployment', title: 'Tests and deployment' },
  { id: 'limits', title: 'Limits' },
]

/** A table whose first column names each row. */
const Table = ({ columns, rows }: { columns: string[]; rows: string[][] }) => (
  <table className="story__table">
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

const ThisWebsite = () => (
  <ProjectPage info={info}>
    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="overview" tabIndex={-1} className="story">
      <h2 className="section-title">Overview</h2>
      <p>
        This site has two halves. The front end is a React app, written in TypeScript and built with Vite. GitHub Pages serves it as
        plain files. The back end is an API written in Python with FastAPI. It stores its data in Postgres and runs on a virtual
        machine in Oracle Cloud.
      </p>
      <p>
        Most pages need no data, so they work without the API. It is there for the chat, the{' '}
        <Link className="link" to="/goals">Goals</Link> page and <Link className="link" to={PENNYPINCH}>PennyPinch</Link>, which
        share it. PennyPinch’s own page covers the bank data, the forecast and the server in more detail.
      </p>
      <figure className="story__figure">
        <Diagram
          plan={PLAN}
          steps={STEPS}
          alt="Diagram: the browser loads the site from GitHub Pages. Its requests go through Cloudflare, by a public path or a login, and down a tunnel to the API on Oracle Cloud, which uses a Postgres database on Neon and Google’s Gemini."
        />
      </figure>
    </section>

    <section id="front-end" tabIndex={-1} className="story">
      <h2 className="section-title">Front end</h2>
      <h3>One folder for each page</h3>
      <p>
        Every page and project has a folder of its own, with a small file that describes it, <code>info.ts</code>. Vite finds these
        files when it builds the site and gathers them into one list. This is a shortened version, with one of
        the <Link className="link" to="/projects/dartboard-detector">projects</Link> as the example:
      </p>
      <figure className="story__figure">
        <pre className="output" tabIndex={0} aria-label="Code: a project’s info file, and the list it is gathered into">{CODE}</pre>
      </figure>
      <p>Several parts of the site are made from that list, so adding a page means adding a folder and nothing else:</p>
      <Table columns={['Part', 'What it takes from the list']} rows={USES} />

      <h3>Loading</h3>
      <p>
        The <code>view</code> line is an import that only runs when it is called, so Vite puts each page’s code in a separate file.
        The page you open loads first. The rest follow in the background, with the projects held back for three seconds, so that
        later pages open at once.
      </p>

      <h3>Changing page</h3>
      <p>
        Moving to another page looks like unrolling a scroll. The new page is uncovered from below if it is further down the menu,
        and from above if it is further up. This uses the browser’s View Transitions, which take a picture of the old page and
        animate between it and the new one. If the browser doesn’t have them, or you have asked for less movement, the page simply
        changes.
      </p>
    </section>

    <section id="landscape" tabIndex={-1} className="story">
      <h2 className="section-title">Landscape and themes</h2>
      <p>
        The landscape on the <Link className="link" to="/">home page</Link> is drawn by code from a seed, which is a short piece of
        text. The same seed always gives the same place. It was inspired
        by <a className="link" href="https://github.com/LingDong-/shan-shui-inf" target="_blank" rel="noreferrer">{'{Shan, Shui}*'}</a> by
        Lingdong Huang. “How it’s made”, under the picture, explains the painting step by step.
      </p>
      <p>
        Painting the land takes a second or more, and doing that on the page’s own thread would freeze it. It happens in web workers
        instead, which are background threads. Four paint the land and a fifth draws each frame, straight onto the page’s canvas.
        The four then keep painting new land ahead of the boat. There is a small fishing game in the picture too, with real species
        to catch.
      </p>
      <p>
        The land is stored as materials and how light they are, such as pale rock or dark leaf, and not as colours. A theme supplies
        the colours, so changing theme doesn’t mean building the land again. The same theme sets the colours of the whole site,
        including the diagrams. There are eight, and until you pick one, the time of day decides.
      </p>
      <figure className="story__figure">
        <ul className="themes">
          {Object.values(THEMES).map(({ name, page }) => (
            <li key={name} style={{ background: page.paper, color: page.text, borderLeftColor: page.rail }}>
              {name}
              <i style={{ background: page.accent }} />
            </li>
          ))}
        </ul>
        <figcaption>Each theme’s side panel, page, text and accent colours.</figcaption>
      </figure>
    </section>

    <section id="back-end" tabIndex={-1} className="story">
      <h2 className="section-title">Back end</h2>
      <h3>How a request finds its way</h3>
      <p>
        The API has its own host name, which is part of every request sent to it. That name leads to Cloudflare, not to my server.
        The server keeps a connection open to Cloudflare, called a tunnel, and Cloudflare passes requests for that host name down
        it. The server therefore needs no open ports. FastAPI then uses the method and the path, such
        as <code>GET /api/goals</code>, to choose the function that answers.
      </p>

      <h3>Checking the login twice</h3>
      <ol>
        <li>
          <strong>Cloudflare Access</strong> stands in front of the private paths. It handles the login page and only lets my account
          in. After that, the browser holds a cookie, and Access adds a signed token to each request it lets through.
        </li>
        <li>
          <strong>The API</strong> checks that token itself, on every private request. It must be signed by Cloudflare, issued for this
          API and still in date.
        </li>
      </ol>
      <p>
        The second check means that a mistake in the Cloudflare settings doesn’t open the private data. The front end also asks the
        API whether I’m logged in, but only to decide what to draw.
      </p>

      <h3>Public and private endpoints</h3>
      <p>
        Visitors have separate endpoints, under <code>/api/public</code>. Private data is left out on the server, because anything
        that is only hidden in the browser can still be read there. The Goals page, where I track my goals for the year, works this
        way:
      </p>
      <Table columns={['Endpoint', 'Who', 'What it does']} rows={ENDPOINTS} />
      <p>
        The public answer has a type of its own with no fields for ticks or habits, so FastAPI can’t send them by accident. The
        endpoint that saves a tick also refuses requests from other websites, since my browser would send my cookie with those too.
      </p>

      <h3>Ticks that never need resetting</h3>
      <p>
        A daily goal should be unticked each morning, and a weekly one each Monday. A job that clears them would lose the history,
        and would leave old ticks behind if it failed to run. Instead, each tick is a row holding the action and the first day of
        the period it covers. These are made-up actions, all ticked on Wednesday 13&nbsp;January&nbsp;2027:
      </p>
      <Table columns={['Action', 'How often', 'Stored under', 'Unticked again']} rows={PERIODS} />
      <p>
        To see if something is done, the API works out the period today is in and looks for that row. When a new period starts there
        is no row yet, so it shows as not done. The old rows stay, and the progress charts are counted from them. The year, action
        and period together are the table’s primary key, so ticking something twice changes nothing.
      </p>
    </section>

    <section id="chat" tabIndex={-1} className="story">
      <h2 className="section-title">The chat</h2>
      <p>
        The chat button on every page asks Gemini, Google’s language model. The browser sends the question to the API, which holds
        the key and streams the answer back as it is written.
      </p>
      <p>
        Each question goes with the words of the page that is open, and one line about every other page. When Gemini needs more, it
        uses a tool called <code>read_pages</code> and says which pages it wants. The browser draws them out of sight, reads their
        text and sends it back. Other tools open a page, scroll to something, or press a button on the open page.
      </p>
      <p>
        Reading, scrolling and pressing happen in your browser, not on the server. For those, the API ends its reply with the list
        of what to do. The browser does it, then asks again with the results, and Gemini carries on from there.
      </p>
      <p>What it can touch is limited in code, not only in its instructions:</p>
      <ul>
        <li>The browser refuses to press links to other sites, or anything marked as off limits, such as logging in or out.</li>
        <li>For visitors, the API has no tool that reads the database. What is private is never on their pages either.</li>
        <li>Each question has a maximum number of steps, and visitors have a limit on requests per hour.</li>
      </ul>
    </section>

    <section id="deployment" tabIndex={-1} className="story">
      <h2 className="section-title">Tests and deployment</h2>
      <p>Each half has its own repository, and GitHub Actions checks and deploys both.</p>
      <ul>
        <li>
          <strong>Front end:</strong> each pull request is linted, type-checked and built. A push to the main branch does the same,
          then publishes the result to GitHub Pages. The build also makes the PDF of my CV.
        </li>
        <li>
          <strong>Back end:</strong> each push is linted and runs over 350 automated tests against a real, temporary Postgres
          database. Banks and Gemini are replaced by fakes. On the main branch, it then builds a Docker image and deploys it to the
          server.
        </li>
      </ul>
      <p>
        Changes to the database’s tables are written as migrations, which are numbered steps kept with the code. The server applies
        any new ones when it starts, before it takes requests. The tests build their database from the same migrations, so those are
        tested on every push too. The API’s code is in
        the <a className="link" href="https://github.com/haelai77/PennyPinchForecast" target="_blank" rel="noreferrer">PennyPinch repository</a>.
      </p>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>The front end has no automated tests. The checks catch code that doesn’t compile, but not a page that looks or behaves wrong.</li>
        <li>The API runs on one server. If it is down, the chat, the Goals page and PennyPinch’s live data stop working, but the rest of the site doesn’t.</li>
        <li>Pages are drawn in the browser, so without JavaScript there is nothing to see except link previews.</li>
        <li>The landscape needs a browser that can draw on a canvas from a worker, and there is no simpler picture for those that can’t.</li>
        <li>The chat can still give a wrong answer, and it stops when Gemini’s request limits run out.</li>
      </ul>
    </section>
  </ProjectPage>
)

export default ThisWebsite
