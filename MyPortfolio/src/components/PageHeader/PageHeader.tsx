/** A page's header (eyebrow, title, subtitle) and, below it, the page's sticky bar, which takes
 *  the title once the header has scrolled away. Pass status and actions to fill the bar. */

import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import StickyBar from '../StickyBar/StickyBar'

type PageHeaderProps = {
  eyebrow?: ReactNode
  /** The page this one belongs to: a link above the title, and an arrow in the sticky bar. */
  back?: { to: string; label: string }
  title: string
  subtitle?: ReactNode
  /** Quiet text in the sticky bar, e.g. "Synced 5 minutes ago". */
  status?: ReactNode
  /** Controls on the right of the sticky bar. */
  actions?: ReactNode
}

/** The header, then the sticky bar (both direct children of the page's column, so the bar sticks
 *  for the whole page). */
const PageHeader = ({ eyebrow, back, title, subtitle, status, actions }: PageHeaderProps) => {
  const header = useRef<HTMLElement>(null)
  return (
    <>
      <header ref={header} className="page-header fade-up">
        {back ? <span className="eyebrow"><Link to={back.to}>← {back.label}</Link></span> : null}
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="page-title">{title}</h1>
        {subtitle ? <p className="subtitle">{subtitle}</p> : null}
      </header>
      <StickyBar title={title} back={back} watch={header} status={status} actions={actions} />
    </>
  )
}

export default PageHeader
