/** Moves between pages the way a scroll painting unrolls: the next page is uncovered from the side you are heading for. The
 *  movement itself is in index.css, under "Page change". */

import { useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { whenCounted } from './analytics'
import { isSource, MENU } from './pages'
import { canMove, move } from './viewChange'

/** Where a page stands in the menu. A page inside one of those, such as a project, comes just after it. */
const place = (path: string) => {
  const inside = MENU.findIndex((page) => path.startsWith(`${page.path}/`))
  return inside < 0 ? MENU.findIndex((page) => page.path === path) : inside + 0.5
}

/** The location to draw: the router's own, but swapped in as part of the movement, where the browser can do that. */
export function usePageChange() {
  const address = useLocation()
  const navigate = useNavigate()
  const fromSource = isSource(address.pathname)
  // Such an address draws the home page from the start, and becomes the home page's once the visit is counted.
  const location = useMemo(() => (fromSource ? { ...address, pathname: '/' } : address), [address, fromSource])
  const [shown, setShown] = useState(location)

  useEffect(() => {
    if (!fromSource) return
    let here = true
    whenCounted().then(() => here && navigate('/', { replace: true }))
    return () => void (here = false)
  }, [fromSource, navigate])

  useEffect(() => {
    if (location === shown) return
    if (location.pathname === shown.pathname || !canMove()) {
      setShown(location)
      return
    }
    move(place(location.pathname) < place(shown.pathname) ? 'up' : 'down', () => flushSync(() => setShown(location)))
  }, [location, shown])

  return shown
}
