/** A project on the Projects page: a picture, what it is and what it was made with. Its drawing plays under the mouse. */

import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Sketch from './Sketch'
import { SKETCHES } from './sketches'
import './ProjectCard.css'

type Props = { to: string; title: string; text: string; madeWith: string; /** The name of its drawing, for one without a picture. */ sketch: string; picture?: ReactNode | ((playing: boolean) => ReactNode) }

const ProjectCard = ({ to, title, text, madeWith, sketch, picture }: Props) => {
  const [playing, setPlaying] = useState(false)

  return (
    <li className="project-card fade-up">
      <Link
        to={to}
        onPointerEnter={(e) => setPlaying(e.pointerType === 'mouse')}
        onPointerLeave={() => setPlaying(false)}
        onFocus={() => setPlaying(true)}
        onBlur={() => setPlaying(false)}
      >
        {picture || sketch in SKETCHES ? (
          <div className="project-card__picture" aria-hidden="true">
            {typeof picture === 'function' ? picture(playing) : (picture ?? <Sketch name={sketch} playing={playing} />)}
          </div>
        ) : null}
        <h2 className="card-title">{title}</h2>
        <p>{text}</p>
        <p className="project__facts project-card__stack">
          {madeWith.split(', ').map((tool) => (
            <span key={tool}>{tool}</span>
          ))}
        </p>
      </Link>
    </li>
  )
}

export default ProjectCard
