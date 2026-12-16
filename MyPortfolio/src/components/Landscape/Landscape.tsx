/** Shows the landscape, filling the element it is given the class of. */

import { useEffect, useRef } from 'react'
import { getLandscape } from './landscape'
import type { LandscapeChoice } from './useLandscape'

type Props = { landscape: LandscapeChoice; className: string }

const Landscape = ({ landscape, className }: Props) => {
  const { seed, theme, tune, setPainting } = landscape
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el || el.closest('[inert]')) return // a page drawn only for the chat to read needs no picture
    const { canvas, blank } = getLandscape(setPainting)
    el.append(canvas)
    return () => {
      if (canvas.parentElement !== el) return
      canvas.remove()
      blank()
    }
  }, [setPainting])

  useEffect(() => {
    if (host.current?.hasChildNodes()) getLandscape(setPainting).show({ seed, theme })
  }, [seed, theme, setPainting])

  useEffect(() => {
    if (host.current?.hasChildNodes()) getLandscape(setPainting).tune(tune)
  }, [tune, setPainting])

  return (
    <div
      ref={host}
      className={className}
      role="img"
      aria-label="Ink landscape of mountains and water: a dragon boat sails past while swifts fly overhead"
    />
  )
}

export default Landscape
