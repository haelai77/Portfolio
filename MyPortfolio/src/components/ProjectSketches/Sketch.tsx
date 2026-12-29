/** A small pixel drawing of what a project does. `draw` gives it for a moment, in frames, so it can play: it moves while it's
 *  playing, and goes back to its still picture after. It takes its colours from the theme. */

import { useEffect, useState, type ReactNode } from 'react'
import { TALL, WIDE } from './grid'

const FRAME_MS = 60

export type Draw = (frame: number) => ReactNode

const Sketch = ({ draw, playing }: { draw: Draw; playing: boolean }) => {
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (!playing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setFrame((t) => t + 1), FRAME_MS)
    return () => {
      clearInterval(id)
      setFrame(0)
    }
  }, [playing])

  return (
    <svg className="sketch" viewBox={`0 0 ${WIDE} ${TALL}`} shapeRendering="crispEdges" aria-hidden="true">
      {draw(frame)}
    </svg>
  )
}

export default Sketch
