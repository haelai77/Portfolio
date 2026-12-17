/** How PennyPinch works, for anyone curious: a diagram of its parts, and the routes through them to pick from. On phones,
 *  where the diagram would be too small to read, each route is a list of its parts instead. */

import { useState } from 'react'
import { PARTS, ROUTES, SECTION_ID } from '@utils/pennypinch/howItsBuilt'
import ArchitectureDiagram from './ArchitectureDiagram'
import PartIcon from './PartIcon'
import './HowItsBuilt.css'

const HowItsBuilt = () => {
  const [name, setName] = useState(ROUTES[0].name)
  const route = ROUTES.find((r) => r.name === name)!

  return (
    <section id={SECTION_ID} className="section how">
      <h2 className="section-title">How it's built</h2>
      <p className="prose">
        A React page, a FastAPI server and a Postgres database. Pick a route to see what happens along it. The code is{' '}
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
      <ArchitectureDiagram route={route} />
      <ol className="how__steps">
        {route.parts.map((id) => {
          const { name, note, icon } = PARTS[id]
          return (
            <li key={id}>
              <PartIcon icon={icon} />
              <strong>{name}</strong>
              <span>{note}</span>
            </li>
          )
        })}
      </ol>
      <ul className="how__points">
        {route.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </section>
  )
}

export default HowItsBuilt
