/** PennyPinch's architecture: a diagram of its components, and the routes through them to select from. */

import { useState } from 'react'
import Diagram from '@components/Diagram/Diagram'
import { PLAN, ROUTES, SECTION_ID } from '@utils/pennypinch/howItsBuilt'
import './HowItsBuilt.css'

const HowItsBuilt = () => {
  const [name, setName] = useState(ROUTES[0].name)
  const route = ROUTES.find((r) => r.name === name)!

  return (
    <section id={SECTION_ID} className="section how">
      <h2 className="section-title">How it's built</h2>
      <p className="prose">
        PennyPinch has a React front end, a FastAPI server and a Postgres database. Select a route to highlight the components it
        uses. The code is{' '}
        <a className="link" href="https://github.com/haelai77/PennyPinchForecast" target="_blank" rel="noreferrer">
          on GitHub
        </a>
        .
      </p>
      <div className="how__routes" role="group" aria-label="Route">
        {ROUTES.map((r) => (
          <button key={r.name} type="button" className="how__route" aria-pressed={r.name === name} onClick={() => setName(r.name)}>
            {r.name}
          </button>
        ))}
      </div>
      <Diagram
        plan={PLAN}
        route={route}
        steps={route.parts}
        alt="Diagram: this page reaches the API on an Oracle Cloud VM through Cloudflare, and the API uses a Postgres database on Neon. The parts of each route are listed below."
      />
      <ul className="how__points">
        {route.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </section>
  )
}

export default HowItsBuilt
