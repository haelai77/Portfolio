/** The links to the previous and next project, for a project page's toolbar. They follow the order of the Projects page. */

import { Link } from 'react-router-dom'
import { PROJECTS } from '@utils/pages'
import './ProjectNav.css'

/** `at` is the address of the project being shown. */
const ProjectNav = ({ at }: { at: string }) => {
  const i = PROJECTS.findIndex(({ path }) => path === at)
  const [previous, next] = [PROJECTS[i - 1], PROJECTS[i + 1]].map((p) => p && { to: p.path, name: p.short ?? p.name })
  return (
    <nav className="project-nav" aria-label="Other projects">
      {previous ? (
        <Link to={previous.to} aria-label={`Previous project: ${previous.name}`}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
          <span>{previous.name}</span>
        </Link>
      ) : null}
      {next ? (
        <Link to={next.to} aria-label={`Next project: ${next.name}`}>
          <span>{next.name}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
        </Link>
      ) : null}
    </nav>
  )
}

export default ProjectNav
