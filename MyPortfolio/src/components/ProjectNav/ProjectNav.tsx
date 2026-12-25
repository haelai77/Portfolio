/** The links to the previous and next project, for a project page's toolbar. They follow the order of the Projects page. */

import { Link } from 'react-router-dom'
import { PENNYPINCH } from '@utils/pages'
import { PROJECTS } from '@utils/projects'
import './ProjectNav.css'

const PAGES = PROJECTS.map(({ slug, short }) => ({ to: `/projects/${slug}`, name: short }))
PAGES.splice(1, 0, { to: PENNYPINCH, name: 'PennyPinch' }) // second, as on the Projects page

/** `at` is the address of the project being shown. */
const ProjectNav = ({ at }: { at: string }) => {
  const i = PAGES.findIndex(({ to }) => to === at)
  const [previous, next] = [PAGES[i - 1], PAGES[i + 1]]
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
