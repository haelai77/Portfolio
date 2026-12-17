/** A project's drawing. It moves while it's playing, and goes back to its still picture after. */

import { useEffect, useState } from 'react'
import { SKETCHES } from './sketches'

const FRAME_MS = 60

const Sketch = ({ name, playing }: { name: string; playing: boolean }) => {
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
    <svg className="sketch" viewBox="0 0 160 80" shapeRendering="crispEdges" aria-hidden="true">
      {SKETCHES[name](frame)}
    </svg>
  )
}

export default Sketch
