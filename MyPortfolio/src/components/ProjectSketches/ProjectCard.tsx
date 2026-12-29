/** A project on the Projects page: a picture, what it is and what it was made with. Its picture plays under the mouse. */

import { useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import type { Info } from '@utils/pages'
import './ProjectCard.css'

type Props = { project: Info; /** The Card in its folder, if it has one. */ Picture?: ComponentType<{ playing: boolean }> }

const ProjectCard = ({ project, Picture }: Props) => {
  const [playing, setPlaying] = useState(false)

  return (
    <li className="project-card fade-up">
      <Link
        to={project.path}
        onPointerEnter={(e) => setPlaying(e.pointerType === 'mouse')}
        onPointerLeave={() => setPlaying(false)}
        onFocus={() => setPlaying(true)}
        onBlur={() => setPlaying(false)}
      >
        {Picture ? (
          <div className="project-card__picture" aria-hidden="true">
            <Picture playing={playing} />
          </div>
        ) : null}
        <h2 className="card-title">{project.name}</h2>
        <p>{project.card ?? project.summary}</p>
        <p className="project__facts project-card__stack">
          {project.madeWith?.split(', ').map((tool) => (
            <span key={tool}>{tool}</span>
          ))}
        </p>
      </Link>
    </li>
  )
}

export default ProjectCard
