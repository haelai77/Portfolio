/** A recording of the real thing in use. It starts on its own unless the visitor has asked for less movement. */

import { useState } from 'react'

type Props = { moving: string; still: string; alt: string; size: [wide: number, tall: number]; children: string }

const Demo = ({ moving, still, alt, size: [width, height], children }: Props) => {
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <figure className="story__figure shot demo">
      <img src={playing ? moving : still} alt={alt} width={width} height={height} />
      <figcaption>
        {children}
        <button type="button" aria-label={playing ? 'Stop' : 'Play'} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'} /></svg>
        </button>
      </figcaption>
    </figure>
  )
}

export default Demo
