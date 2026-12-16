/* Paints the picture in on first load, in the order an ink painter might: the sun, with sky and clouds blooming out from it,
   then the water in long level strokes, then the hills from far to near, the pine growing from its rock, the boat, and last
   the birds one by one. Every part goes on as a pale wash first and is then deepened. `s.ink` is the time since the brush
   first touched the paper, in seconds; a finished picture has none. A new picture or new colours spread over the old ones
   from the sun. */

import { clamp, spread } from './materials.js'
import { page } from './page.js'
import { bayer, noise } from './random.js'

const WHEN = {
  sky: [0, 0.7],
  water: [0.35, 0.8],
  0: [0.7, 0.5],
  1: [0.85, 0.55],
  2: [1, 0.6],
  3: [1.15, 0.75],
  4: [1.5, 0.85],
  boat: [2, 0.5],
  birds: [2.1, 0.8],
} // when each part starts, and for how long

const REDO = 1.4 // seconds to paint over an old picture
const DONE = 2.9,
  WASH = 105,
  LAG = 0.32,
  WET = 0.16 // seconds in all; strength of the first wash; how far behind it the full tone follows; how ragged the wet edge is

/* Move the brush on. If the land is not ready when the brush gets to it, everything after the water starts that much later. */
export function inkOn(s, dt) {
  if (s.ink === undefined) return
  s.ink += dt
  if (!s.ready) s.late = Math.max(0, s.ink - WHEN[0][0])
  if (s.ink - (s.late ?? 0) > DONE) s.ink = s.brush = undefined
}

/* How much of a part has been painted, from 0 to 1. */
export const painted = (s, part) =>
  s.ink === undefined
    ? 1
    : clamp((s.ink - (part === 'sky' || part === 'water' ? 0 : (s.late ?? 0)) - WHEN[part][0]) / WHEN[part][1], 0, 1)

/* The order in which the brush reaches each point of a part: 0 first, 1 last. Kept with the picture. */
const strokes = (s, part) => ((s.strokes ??= {})[part] ??= plan(s, part))

/* Work that order out. */
function plan(s, part) {
  const { W, H, sun, shore } = s,
    n = noise(`${s.seed}/brush`).n,
    level = (v) => clamp(v, 0, 1),
    boat = s.boats[0],
    list = s.layers[part] ?? [],
    top = Math.min(H, ...list.map((p) => p.y)),
    base = s.bases[part] ?? H,
    up = (y) => level((base - y) / (base - top)),
    side = part % 2
  const order =
    {
      sky: (x, y) => (Math.hypot(x - sun.x, (y - sun.y) * 1.5) / W) * 0.95 + (n(x * 0.02, y * 0.05, 1) - 0.5) * 0.4,
      water: (x, y) => ((y - shore) / (H - shore)) * 0.6 + n(x * 0.008, y * 0.22, 2) * 0.4, // long level strokes
      boat: (x, y) => ((boat.y + boat.h - y) / boat.h) * 0.75 + n(x * 0.2, y * 0.1, 3) * 0.25, // hull first, then up the masts
      4: (x, y) => up(y) * 0.75 + n(x * 0.07, y * 0.07, 4) * 0.25, // rock, trunk, then needles
    }[part] ?? ((x, y) => (side ? 1 - x / W : x / W) * 0.4 + (1 - up(y)) * 0.3 + n(x * 0.16, y * 0.018, 5 + part) * 0.3) // hills in upright strokes, each range from the other side
  return spread(W, H, 3, (x, y) => level(order(x, y)))
}

/* A mask over a W x H picture that follows the brush through `order`. */
const masked = (W, H, order) => ({ order, image: new ImageData(W, H), mask: new OffscreenCanvas(W, H), at: -1 })

/* Move a mask on to fraction `f`: solid where the brush has been, or with `rest`, where it has yet to go. `scale` narrows
   the wet edge. */
function follow(b, f, scale = 1, rest = false) {
  if (b.at === f) return
  const { width: W, height: H } = b.image,
    px = new Uint32Array(b.image.data.buffer),
    lag = LAG * scale,
    wet = WET * scale,
    reach = f * (1 + lag + wet) - wet / 2
  b.at = f
  for (let y = 0, o = 0; y < H; y++)
    for (let x = 0; x < W; x++, o++) {
      const left = reach - b.order[o] + bayer(x, y) * wet,
        a = left > lag ? 255 : left > 0 ? WASH : 0
      px[o] = (rest ? 255 - a : a) << 24
    }
  b.mask.getContext('2d').putImageData(b.image, 0, 0)
}

/* Keep only what a mask covers of what `g` has drawn. */
function keep(g, b, big) {
  g.globalCompositeOperation = 'destination-in'
  g.imageSmoothingEnabled = false
  g.drawImage(b.mask, 0, 0, b.mask.width * big, b.mask.height * big)
  g.globalCompositeOperation = 'source-over'
}

/* Draw one part of the picture with `draw`, showing only what the brush has reached so far. */
export function brushed(s, part, draw) {
  const f = painted(s, part)
  if (f === 1) return draw()
  if (f === 0) return
  const { W, H } = s,
    made = (s.brush ??= {}),
    b = (made[part] ??= masked(W, H, strokes(s, part))),
    wet = (made.wet ??= new OffscreenCanvas(page.out.width, page.out.height).getContext('2d'))
  follow(b, f)
  const main = page.g
  page.g = wet
  page.g.clearRect(0, 0, page.out.width, page.out.height)
  draw()
  keep(wet, b, s.big)
  page.g = main
  page.g.drawImage(wet.canvas, 0, 0)
}

/* Start painting picture `s` over `canvas`, a copy of what was there before. It blooms out from the sun, and the water
   changes along with what it reflects, so the two pictures only ever meet along one soft edge. */
export function repaint(s, canvas) {
  const { W, H, sun, shore } = s,
    n = noise(`${s.seed}/brush`).n,
    order = spread(W, H, 3, (x, y) => {
      const up = y < shore ? y : 2 * shore - y
      return clamp(
        (Math.hypot(x - sun.x, (up - sun.y) * 1.3) / W) * 1.1 + (n(x * 0.02, up * 0.03, 1) - 0.5) * 0.25,
        0,
        1,
      )
    })
  return {
    ...masked(W, H, order),
    g: new OffscreenCanvas(canvas.width, canvas.height).getContext('2d'),
    canvas,
    age: 0,
  }
}

/* Lay what is left of the old picture over the new one. Returns whether any is. */
export function leftover(s, old) {
  old.age += s.dt / REDO
  if (old.age >= 1) return false
  follow(old, old.age, 0.35, true)
  old.g.clearRect(0, 0, old.canvas.width, old.canvas.height)
  old.g.drawImage(old.canvas, 0, 0)
  keep(old.g, old, s.big)
  page.g.drawImage(old.g.canvas, 0, 0)
  return true
}
