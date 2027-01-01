/** The landscape's canvas and the workers that paint it. There is one for the whole visit: it is made the first time
 *  it's shown, then moved in and out of the page. Coming back to Home brushes it in again, but the land is already there. */

import makerUrl from './painter/maker.js?worker&url'
import { THEMES, type ThemeName } from './themes'

/** Weather laid over any theme. Only one at a time; none is clear. */
export type Weather = 'snow' | 'rain'
/** String lights: plain warm white, or Christmas colours. */
export type Lights = 'warm' | 'christmas'
/** What is painted: a seed always gives the same place. String lights go with any weather. */
export type Look = { seed: string; theme: ThemeName; weather?: Weather; lights?: Lights }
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
type OnBusy = (busy: boolean, spots?: Spots, settled?: boolean) => void

const MAKERS = 4 // one for each entry of JOBS in painter/land.js
const WIDE = 600 // from this width, the sky behind the words is kept clear and the flock is bigger
const SETTLE_MS = 250 // a window being resized is only painted for once it stops
const SLACK = 6 // pixels of resizing not worth a new painting
/** Whether the picture is drawn on about half as many screen pixels each way and enlarged by the browser, where the screen is
 *  fine enough to spare them. A phone at three screen pixels to one of the page's then fills a quarter as many. Phones do;
 *  `?fast=1` or `?fast=0` on the address asks for it, or for every pixel, on any screen. */
const FAST = new URLSearchParams(window.location.search).get('fast')

/** `blank` goes back to bare paper, to be painted in again the next time it's on screen. */
type Landscape = {
  canvas: HTMLCanvasElement
  show: (look: Look) => void
  blank: () => void
  tune: (tune: Tune) => void
  play: (play: Play | Close) => void
}
let made: Landscape | null = null

const LATE_MS = 6000 // the longest the page waits for the picture before it changes its own colours
let turned: (() => void) | null = null // hears the last picture asked for begin to show

/** Wait until the picture begins to turn to the colours just picked, so that the page can follow it: in no time where there
 *  is no picture. Picking others meanwhile means waiting for those. */
export const whenTurning = () =>
  new Promise<void>((done) => {
    if (!made?.canvas.isConnected) return done()
    turned = done
    setTimeout(done, LATE_MS)
  })

/** The landscape, made on first use. `onBusy` hears when a painting starts and ends, and then where things are; and, as
 *  `settled`, when the new picture has finished spreading over the old one. */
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
    const key = [want.seed, want.theme, want.weather, want.lights, w, h].join()
    if (key === asked) return
    asked = key
    size = [w, h]
    const dpr = window.devicePixelRatio || 1
    const big = Math.max(1, Math.round((w > WIDE ? 1.6 : 1.2) * dpr)) // screen pixels in one painted pixel
    const [wide, high] = [Math.round(w * dpr), Math.round(h * dpr)]
    // Never fewer than two, so the far hills, painted two to a pixel, still fall on whole pixels of the canvas.
    const drawn = (FAST ? FAST === '1' : w <= WIDE) ? Math.min(big, Math.max(2, Math.ceil(big / 2))) : big // canvas pixels in one painted pixel
    canvas.style.imageRendering = drawn < big ? 'pixelated' : ''
    const { page, paint, dark } = THEMES[want.theme]
    onBusy(true)
    painter.postMessage({
      id: ++id,
      seed: want.seed,
      W: Math.ceil(wide / big),
      H: Math.ceil(high / big),
      big: drawn,
      wide: Math.round((wide * drawn) / big),
      high: Math.round((high * drawn) / big),
      calm: w > WIDE,
      colours: { ...paint, paper: page.paper, dark, ...(want.weather && { [want.weather]: true }), ...(want.lights && { lights: want.lights }) },
    })
  }
  painter.onmessage = ({ data }) => {
    if (data.id !== id) return
    if (data.turning) turned?.()
    else if (data.settled) onBusy(false, undefined, true)
    else onBusy(false, data.spots)
  }

  let seen = true
  /** The painter rests while the picture is scrolled out of view, or the page is hidden. */
  const rouse = () => painter.postMessage({ awake: seen && !document.hidden })
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting
    rouse()
  }).observe(canvas)
  document.addEventListener('visibilitychange', rouse)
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

  let folding = 0
  /** Tell the painter where the side panel ends, as a share of the picture's width: the picture's left rim lies there. It
      keeps telling while the panel folds, so the rim moves with it. */
  const edge = () => {
    painter.postMessage({ left: parseFloat(getComputedStyle(canvas).getPropertyValue('--side')) / canvas.offsetWidth || 0 })
    if (performance.now() < folding) requestAnimationFrame(edge)
  }
  document.addEventListener('transitionrun', (e) => {
    if (e.propertyName !== '--side') return
    folding = performance.now() + 450
    edge()
  })

  let wait: number | undefined
  new ResizeObserver(() => {
    edge()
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
