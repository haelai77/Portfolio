/** Two pictures of the same thing, one over the other, with a handle to drag between them. */

import { useState, type CSSProperties } from 'react'

type CompareProps = { under: string; over: string; alt: string; label: string }

const Compare = ({ under, over, alt, label }: CompareProps) => {
  const [at, setAt] = useState(50)
  return (
    <div className="compare" style={{ '--at': `${at}%` } as CSSProperties}>
      <img src={under} alt={alt} width="1400" height="788" loading="lazy" />
      <img src={over} alt="" width="1400" height="788" loading="lazy" />
      <input type="range" min="0" max="100" step="any" value={at} aria-label={label} onChange={(e) => setAt(+e.target.value)} />
      <i />
    </div>
  )
}

export default Compare
