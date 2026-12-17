/** The bar that sticks to the top of a page as it scrolls. Once the page's big title has scrolled
 *  up under it, a small copy of the title slides in on the left.
 *
 *  With a status or actions it is a full toolbar, always shown. Without, it takes no space and stays
 *  out of sight until the title has scrolled away, so pages with nothing to put in it don't get an
 *  empty row. PageHeader renders it; it must sit directly in the page's column to stick there. */

import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import './StickyBar.css'

type StickyBarProps = {
  title: string
  /** The element whose scrolling away brings the small title in: the page's header. */
  watch: RefObject<HTMLElement | null>
  /** Where the arrow before the title goes. */
  back?: { to: string; label: string }
  /** Quiet text after the title, e.g. "Synced 5 minutes ago". */
  status?: ReactNode
  /** Controls on the right. */
  actions?: ReactNode
}

const BAR_HEIGHT = 56

/** The sticky bar; see the module docstring. */
const StickyBar = ({ title, back, watch, status, actions }: StickyBarProps) => {
  const [titled, setTitled] = useState(false)

  useEffect(() => {
    const header = watch.current
    if (!header) return
    // The top margin is the bar's height, so the swap happens as the title slides under it.
    const observer = new IntersectionObserver(([entry]) => setTitled(!entry.isIntersecting), {
      rootMargin: `-${BAR_HEIGHT}px 0px 0px 0px`,
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [watch])

  const bare = !status && !actions
  return (
    <div className={`sticky-bar ${bare ? 'sticky-bar--bare' : ''} ${titled ? 'sticky-bar--titled' : ''}`}>
      <div className="sticky-bar__inner">
        <div className="sticky-bar__lead">
          {back ? <Link className="sticky-bar__back" to={back.to} aria-label={`Back to ${back.label}`}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7.5 3L2.5 8l5 5" /></svg></Link> : null}
          <span className="sticky-bar__title" aria-hidden="true">
            {title}
          </span>
          {status ? <span className="sticky-bar__status">{status}</span> : null}
        </div>
        {actions ? <div className="sticky-bar__actions">{actions}</div> : null}
      </div>
    </div>
  )
}

export default StickyBar
