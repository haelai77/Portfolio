/** A project's drawing on its own page, with a button to play it and a line about it. */

import { useState } from 'react'
import Sketch, { type Draw } from '../ProjectSketches/Sketch'

const PlayableSketch = ({ draw, children }: { draw: Draw; children?: string }) => {
  const [playing, setPlaying] = useState(false)
  return (
    <figure className="story__figure playable">
      <Sketch draw={draw} playing={playing} />
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Stop' : 'Play'}</button>
      {children ? <figcaption>{children}</figcaption> : null}
    </figure>
  )
}

export default PlayableSketch
