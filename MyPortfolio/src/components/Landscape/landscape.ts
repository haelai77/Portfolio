/** The landscape's canvas and the workers that paint it. There is one for the whole visit: it is made the first time
 *  it's shown, then moved in and out of the page. Coming back to Home brushes it in again, but the land is already there. */

import makerUrl from './painter/maker.js?worker&url'
import { THEMES, type ThemeName } from './themes'

/** What is painted: a seed always gives the same place. */
export type Look = { seed: string; theme: ThemeName }
/** How many birds, and how fast they and the boat go: 1 is the usual. */
export type Tune = { birds: number; flight: number; sail: number }
/** Where the fishing float and the robot's hat are, as fractions of the canvas from its top left. They move when the camera does. */
export type Spots = { float: [number, number]; hat: [number, number] }
/** The rod and float during a game, each 0 to 1: float under, line pulled, fish brought in, fish near the surface. Then the
 *  timing ring, in laps, and a picture of the fish hanging from the rod. */
export type Play = {
  dip: number
  pull: number
  /** How tight the line is: it turns gold from a quarter, and red at 1. */
  strain: number
  near: number
  shade: number
  ring: { needle: number; from: number; to: number } | null
  fish: ImageData | null
  /** A fish has just taken the float. */
  bite: boolean
  /** The line is about to break. */
  fraying: boolean
  /** The line has just broken. */
  snapped: boolean
}
/** Moves in on the boat or back out. `middle` is the middle of what can be seen, as a part of the canvas's width. */
export type Close = { close: boolean; middle?: number }
type OnBusy = (busy: boolean, spots?: Spots) => void

const MAKERS = 4 // one for each entry of JOBS in painter/land.js
const WIDE = 600 // from this width, the sky behind the words is kept clear and the flock is bigger
const SETTLE_MS = 250 // a window being resized is only painted for once it stops
const SLACK = 6 // pixels of resizing not worth a new painting

/** `blank` goes back to bare paper, to be painted in again the next time it's on screen. */
type Landscape = {
  canvas: HTMLCanvasElement
  show: (look: Look) => void
  blank: () => void
  tune: (tune: Tune) => void
  play: (play: Play | Close) => void
}
let made: Landscape | null = null

/** The landscape, made on first use. `onBusy` hears when a painting starts and ends, and then where things are. */
export function getLandscape(onBusy: OnBusy): Landscape {
  return (made ??= makeLandscape(onBusy))
}

/** Start the painter, and the makers that each paint part of the land and talk to it directly. */
function startWorkers() {
  const painter = new Worker(new URL('./painter/painter.js', import.meta.url), { type: 'module' })
  const makers = Array.from({ length: MAKERS }, () => {
    const line = new MessageChannel()
    const maker = new Worker(makerUrl, { type: 'module' })
    maker.postMessage(line.port1, [line.port1])
    return line.port2
  })
  return { painter, makers }
}
/** On Home they start along with the script, before there is anything on the page. */
const early = window.location.pathname === '/' ? startWorkers() : null

/** Wire the workers to a new canvas. */
function makeLandscape(onBusy: OnBusy): Landscape {
  const canvas = document.createElement('canvas')
  const { painter, makers } = early ?? startWorkers()
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const screen = canvas.transferControlToOffscreen()
  // The makers' file is named after what's in it, so land kept by an older one is not used. In development it always has the same name.
  const version = import.meta.env.DEV ? `${Date.now()}` : makerUrl
  painter.postMessage({ canvas: screen, still, makers, version }, [screen, ...makers])

  let want: Look | null = null
  let asked = '' // what the painter was last asked for
  let size = [0, 0]
  let id = 0

  /** Ask for the wanted picture at the canvas's size, unless that is what it already shows. */
  const ask = () => {
    const [w, h] = [canvas.offsetWidth, canvas.offsetHeight]
    if (!want || !w || !h) return
    const key = [want.seed, want.theme, w, h].join()
    if (key === asked) return
    asked = key
    size = [w, h]
    const dpr = window.devicePixelRatio || 1
    const big = Math.max(1, Math.round((w > WIDE ? 1.6 : 1.2) * dpr)) // screen pixels in one painted pixel
    const [wide, high] = [Math.round(w * dpr), Math.round(h * dpr)]
    const { page, paint, dark } = THEMES[want.theme]
    onBusy(true)
    painter.postMessage({
      id: ++id,
      seed: want.seed,
      W: Math.ceil(wide / big),
      H: Math.ceil(high / big),
      big,
      wide,
      high,
      calm: w > WIDE,
      colours: { ...paint, paper: page.paper, dark },
    })
  }
  painter.onmessage = ({ data }) => data.id === id && onBusy(false, data.spots)

  new IntersectionObserver(([entry]) => painter.postMessage({ awake: entry.isIntersecting })).observe(canvas)
  let scrolled: number | undefined
  /** Tell the painter while anything is being scrolled, so it leaves room for that. */
  const onScroll = () => {
    if (!scrolled) painter.postMessage({ moving: true })
    clearTimeout(scrolled)
    scrolled = window.setTimeout(() => {
      scrolled = undefined
      painter.postMessage({ moving: false })
    }, 150)
  }
  window.addEventListener('scroll', onScroll, { capture: true, passive: true }) // the page scrolls inside an element

  let wait: number | undefined
  new ResizeObserver(() => {
    clearTimeout(wait)
    wait = window.setTimeout(() => {
      if (Math.hypot(canvas.offsetWidth - size[0], canvas.offsetHeight - size[1]) > SLACK) ask()
    }, SETTLE_MS)
  }).observe(canvas)

  return {
    canvas,
    show: (look) => {
      want = look
      ask()
    },
    blank: () => painter.postMessage({ blank: true }),
    tune: (tune) => painter.postMessage({ tune }),
    play: (play) => painter.postMessage({ play }),
  }
}
