/* Paints the picture in on first load, in the order an ink painter might: the sun comes up out of
   the paper, then the water in long level strokes, the sky and its fog rolling out from the sun, then the hills from far to near, the pine growing from its rock, the boat, and last
   the birds one by one. Every part goes on as a pale wash first and is then deepened. `s.ink` is the time since the brush
   first touched the paper, in seconds, and below zero while the sun comes up; a finished picture has none. A new picture or new colours spread over the old ones
   from the sun. */

import { clamp, ease, spread } from './materials.js'
import { page } from './page.js'
import { bayer, noise } from './random.js'

const WHEN = {
  water: [0, 0.8],
  sky: [0.3, 1],
  0: [0.7, 0.5],
  1: [0.85, 0.55],
  2: [1, 0.6],
  3: [1.15, 0.75],
  4: [1.5, 0.85],
  boat: [2, 0.5],
  birds: [2.1, 0.8],
} // when each part starts, and for how long

export const DAWN = 0.7 // seconds the sun takes to come up
const REDO = 2, // seconds to paint over an old picture
  SUN = 0.24, // the part of that spent on the sun alone
  SOFT = 0.2, // how wide the edge of the change is, as a part of the way it has to go
  CELL = 4
const DONE = 2.9,
  WASH = 105,
  LAG = 0.32,
  WET = 0.16 // seconds in all; strength of the first wash; how far behind it the full tone follows; how ragged the wet edge is

/* Move the brush on. If the land is not ready when the brush gets to it, it starts that much later, along with all that follows. */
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
const masked = (W, H, order, soft) => ({ order, soft, image: new ImageData(W, H), mask: new OffscreenCanvas(W, H), at: -1 })

/* Move a mask on to fraction `f`: solid where the brush has been. A soft one has no edge to its wash, so it rolls out like fog. */
function follow(b, f) {
  if (b.at === f) return
  const { width: W, height: H } = b.image,
    px = new Uint32Array(b.image.data.buffer),
    reach = f * (1 + LAG + WET) - WET / 2
  b.at = f
  for (let y = 0, o = 0; y < H; y++)
    for (let x = 0; x < W; x++, o++) {
      const left = reach - b.order[o] + bayer(x, y) * WET
      px[o] = (b.soft ? ease(0, LAG, left) * 255 : left > LAG ? 255 : left > 0 ? WASH : 0) << 24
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
    b = (made[part] ??= masked(W, H, strokes(s, part), part === 'sky')),
    wet = (made.wet ??= new OffscreenCanvas(page.out.width, page.out.height).getContext('2d'))
  follow(b, f)
  const main = page.g
  page.g = wet
  page.g.clearRect(0, 0, page.out.width, page.out.height)
  try {
    draw()
  } finally {
    page.g = main
  }
  keep(wet, b, s.big)
  page.g.drawImage(wet.canvas, 0, 0)
}

/* The sun of picture `s` cut out of its sky, pixel for pixel. */
export function sunOf({ sun, pads }) {
  const left = Math.floor(sun.x - sun.r),
    top = Math.floor(sun.y - sun.r),
    side = Math.ceil(sun.r * 2) + 2,
    art = new OffscreenCanvas(side, side),
    g = art.getContext('2d')
  for (let y = 0; y < side; y++) {
    const half = Math.sqrt(Math.max(0, sun.r ** 2 - (top + y - sun.y) ** 2)),
      from = Math.ceil(sun.x - half),
      wide = Math.floor(sun.x + half) - from + 1
    if (half && wide > 0) g.drawImage(pads.sky, from, top + y, wide, 1, from - left, y, wide, 1)
  }
  return { art, left, top, shown: 0 }
}

/* How far up the sun is, from 0 to 1, when the brush's clock says `ink`. */
export const risen = (ink) => ease(-DAWN, 0, ink)

/* Draw a sun on its own, as far as it has come: the new one in an old picture's sky, or the first thing on bare paper. Hills are
   drawn after it, so they stay in front. */
export function sunrise(rising, big) {
  if (!rising) return
  const { art, left, top, shown } = rising
  page.g.globalAlpha = shown
  page.g.imageSmoothingEnabled = false
  page.g.drawImage(art, left * big, top * big, art.width * big, art.height * big)
  page.g.globalAlpha = 1
}

/* Start painting picture `s` over `from`, the one before. In the same place the sun turns first, then the
   change spreads out from it in soft blobs. The order is worked out for every CELL x CELL painted pixels and blurred between. */
export function repaint(s, from) {
  const { sun } = s,
    W = Math.ceil(s.W / CELL) + 1,
    H = Math.ceil(s.H / CELL) + 1,
    n = noise(`${s.seed}/brush`).n,
    blob = 5.5 / s.H, // about this many down the picture
    lumps = (x, y) => (n(x * blob, y * blob, 1) + n((x + y) * blob * 0.8, (y - x) * blob * 0.8, 2)) / 2 - 0.5, // two, turned against each other, so they come out round
    reach = Math.hypot(Math.max(sun.x, s.W - sun.x), Math.max(sun.y, s.H - sun.y)),
    order = new Float32Array(W * H)
  for (let j = 0, o = 0; j < H; j++)
    for (let i = 0; i < W; i++, o++) {
      const x = i * CELL,
        y = j * CELL,
        away = Math.hypot(x - sun.x, y - sun.y),
        beyond = clamp((away - sun.r) / (reach - sun.r), 0, 1)
      order[o] = SUN + (1 - SUN) * clamp(beyond + lumps(x, y) * 0.45 * Math.min(1, beyond * 5), 0, 1)
    }
  const same = s.seed === from.seed
  from.rising = same ? sunOf(s) : null
  return {
    ...masked(W, H, order),
    from,
    g: new OffscreenCanvas(page.out.width, page.out.height).getContext('2d'),
    age: same ? 0 : SUN, // two places have two suns: no waiting for one to become the other
  }
}

/* How far the change has come along its order. It starts gently. */
const reached = (past) => past.age ** 1.3 * (1 + SOFT)

/* Move the change on by `dt` seconds. Returns whether there is any left. */
export function spreading(past, dt) {
  past.age += dt / REDO
  if (past.from.rising) past.from.rising.shown = ease(0, SUN * 1.25, reached(past)) // still turning as the change sets off
  return past.age < 1
}

/* Draw the new picture with `draw`, over the old one that is already there, as far as the change has spread. */
export function over(s, past, draw) {
  const { out, g } = page,
    { image, mask, order } = past,
    side = CELL * s.big,
    f = reached(past)
  for (let o = 0; o < order.length; o++) image.data[o * 4 + 3] = ease(0, 1, (f - order[o]) / SOFT) * 255
  mask.getContext('2d').putImageData(image, 0, 0)
  Object.assign(page, { out: past.g.canvas, g: past.g })
  page.g.clearRect(0, 0, out.width, out.height)
  draw()
  page.g.globalCompositeOperation = 'destination-in'
  page.g.imageSmoothingEnabled = true
  page.g.drawImage(mask, -side / 2, -side / 2, mask.width * side, mask.height * side)
  page.g.globalCompositeOperation = 'source-over'
  Object.assign(page, { out, g })
  g.drawImage(past.g.canvas, 0, 0)
}
