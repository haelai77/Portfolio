/** Shown while something loads: a small patch of the side bar's window pattern, which draws itself from the middle out. */

import './Loader.css'

/** One begonia window, as in assets/windows.svg. */
const WINDOW =
  'M0-50C3-45 7-43.5 11-41.5 19-38 24-32 24-24 32-24 38-19 41.5-11 43.5-7 45-3 50 0 45 3 43.5 7 41.5 11 38 19 32 24 24 24 24 32 19 38 11 41.5 7 43.5 3 45 0 50-3 45-7 43.5-11 41.5-19 38-24 32-24 24-32 24-38 19-41.5 11-43.5 7-45 3-50 0-45-3-43.5-7-41.5-11-38-19-32-24-24-24-24-32-19-38-11-41.5-7-43.5-3-45 0-50Z'

/** Where the pieces go, in half windows from the middle, each clockwise from the top. */
const DOTS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const FAR = [[0, -2], [1, -1], [2, 0], [1, 1], [0, 2], [-1, 1], [-2, 0], [-1, -1]]

const place = ([x, y]: number[]) => `translate(${104 * x} ${104 * y})`

const Piece = ({ kind, after }: { kind: string; after: number }) => (
  <path className={`loader__${kind}`} d={WINDOW} pathLength={1} style={{ animationDelay: `${after}s` }} />
)

/** A window's two outlines, one drawn after the other. */
const Outline = ({ after }: { after: number }) => (
  <>
    <Piece kind="line" after={after} />
    <g transform="scale(.775)"><Piece kind="line loader__line--inner" after={after + 0.12} /></g>
  </>
)

const Loader = () => (
  <div className="loader" aria-busy="true">
    <svg viewBox="-264 -264 528 528" role="img" aria-label="Loading">
      <g className="loader__middle"><Outline after={0} /><Piece kind="dot" after={0.3} /></g>
      {DOTS.map((at, i) => <g key={i} transform={place(at)}><Piece kind="dot" after={0.45 + i / 10} /></g>)}
      {FAR.map((at, i) => <g key={i} transform={place(at)} className="loader__far"><Outline after={0.8 + i / 10} /></g>)}
    </svg>
  </div>
)

export default Loader
