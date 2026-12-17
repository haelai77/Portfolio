/** Moves between pages the way a scroll painting unrolls: the next page is uncovered from the side you are heading for. The
 *  movement itself is in index.css, under "Page change". */

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { PAGES } from './pages'

/** Where a page stands in the menu. A page inside one of those, such as a project, comes just after it. */
const place = (path: string) => {
  const inside = PAGES.findIndex((page) => path.startsWith(`${page.path}/`))
  return inside < 0 ? PAGES.findIndex((page) => page.path === path) : inside + 0.5
}

/** The location to draw: the router's own, but swapped in as part of the movement, where the browser can do that. */
export function usePageChange() {
  const location = useLocation()
  const [shown, setShown] = useState(location)

  useEffect(() => {
    if (location === shown) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (location.pathname === shown.pathname || still || !document.startViewTransition) {
      setShown(location)
      return
    }
    document.documentElement.dataset.way = place(location.pathname) < place(shown.pathname) ? 'up' : 'down'
    const change = document.startViewTransition(() => flushSync(() => setShown(location)))
    change.ready.catch(() => {}) // overtaken by the next change, or the tab is hidden: the page is still swapped
  }, [location, shown])

  return shown
}
