/** Pages whose code is fetched on its own, so it doesn't hold up the rest of the site. */

import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import Loader from '@components/Loader/Loader'

/** A page that loads when it's first shown, or earlier with `ready`. Once loaded it is drawn at once, unlike React's `lazy`, so
 *  the page change has something to uncover. Until then `waiting` is shown. */
export function later<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, waiting: ReactNode = <Loader />) {
  let Page: ComponentType<P> | null = null
  const ready = () => load().then((module) => void (Page = module.default))
  const Later = (props: P) => {
    const [, redraw] = useState(false)
    useEffect(() => {
      if (Page) redraw(true) // it arrived just after the first draw
      else ready().then(() => redraw(true))
    }, [])
    return Page ? <Page {...props} /> : waiting
  }
  return Object.assign(Later, { ready })
}
