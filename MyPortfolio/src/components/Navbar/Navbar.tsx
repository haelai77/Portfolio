/** The side panel: the name and the pages. It folds to a strip, which it does by
 *  itself when the window gets narrow, and is a top bar with a drop-down on phones. */

import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PAGES, PENNYPINCH } from '@utils/pages'
import './Navbar.css'

const narrow = window.matchMedia('(max-width: 960px)')
const phone = window.matchMedia('(max-width: 600px)')

const Navbar = () => {
  const { pathname } = useLocation()
  const [folded, setFolded] = useState(narrow.matches)

  useEffect(() => {
    const follow = () => setFolded(narrow.matches)
    const sizes = [narrow, phone]
    sizes.forEach((size) => size.addEventListener('change', follow))
    return () => sizes.forEach((size) => size.removeEventListener('change', follow))
  }, [])

  /** On phones, put the menu away once a page is picked. */
  const onPick = () => phone.matches && setFolded(true)

  return (
    <aside className={`navbar ${folded ? 'navbar--folded' : ''}`}>
      <Link className="navbar__brand" to="/" lang="zh" aria-label="黎佩德, home" onClick={onPick}>
        黎佩德
      </Link>
      <button
        type="button"
        className="navbar__fold"
        aria-controls="navbar-drawer"
        aria-expanded={!folded}
        aria-label={folded ? 'Expand navigation' : 'Collapse navigation'}
        onClick={() => setFolded((on) => !on)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path className="navbar__chevron" d="M14.5 6l-6 6 6 6" strokeLinejoin="round" />
          <path className="navbar__burger" d="M4 8h16" />
          <path className="navbar__burger" d="M4 16h16" />
        </svg>
      </button>
      <div className="navbar__drawer" id="navbar-drawer" inert={folded}>
        <nav aria-label="Main">
          {PAGES.map(({ path, name }) => (
            // PennyPinch has its own link, so Projects isn't marked as well.
            <NavLink key={path} to={path} end={pathname === PENNYPINCH} onClick={onPick}>
              {name}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  )
}

export default Navbar
