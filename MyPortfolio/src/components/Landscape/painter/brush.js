/* Paints the picture in on first load, in the order an ink painter might: the sun is drawn on the
   paper first, then the water in long level strokes, the sky and its fog rolling out from the sun, then the hills from far to near, the pine growing from its rock, the boat, and last
   the birds one by one. Every part goes on as a pale wash first and is then deepened. `s.ink` is the time since the brush
   first touched the paper, in seconds, and below zero while the sun comes up; a finished picture has none. A new picture or new colours spread over the old ones
   from the sun. */

import { clamp, ease, spread } from './materials.js'
import { page } from './page.js'
import { bayer, noise } from './random.js'
import { ensoOver } from './enso.js'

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

export const DAWN = 1.3 // seconds the sun takes to draw and fill
const ENSO = 0.64, // the part of that spent on its stroke
  REDO = 2, // seconds to paint over an old picture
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
  if (s.ink >= 0 && (s.strokes?.sky === null || s.strokes?.water === null)) return // the sun holds until the makers send their orders
  s.ink += dt
  if (!s.ready || s.strokes?.[0] === null) s.late = Math.max(0, s.ink - WHEN[0][0]) // waiting for the land, or for its order
  if (s.ink - (s.late ?? 0) > DONE) s.ink = s.brush = undefined
}

/* How much of a part has been painted, from 0 to 1: none of the land while there isn't any, as in an old picture that the land
   came too late for. */
export const painted = (s, part) =>
  !s.ready && part !== 'sky' && part !== 'water'
    ? 0
    : s.ink === undefined
    ? 1
    : clamp((s.ink - (part === 'sky' || part === 'water' ? 0 : (s.late ?? 0)) - WHEN[part][0]) / WHEN[part][1], 0, 1)

/* The parts the brush paints through a mask, first to last. */
export const PARTS = ['water', 'sky', 0, 1, 2, 3, 4, 'boat']
const BANDS = 1024 // how finely a mask's pixels are sorted by when the brush reaches them

/* The order in which the brush reaches each point of a part: 0 first, 1 last. Kept with the picture. The makers work it out
   ahead (`null` while they do, and then nothing is drawn); if it was never asked for, it is worked out here. */
const strokes = (s, part) => {
  const all = (s.strokes ??= {})
  return all[part] === null ? null : (all[part] ??= plan(sketch(s, part), part))
}

/* What working out a part's order needs to know of picture `s`, small enough to send to a maker. */
export function sketch(s, part) {
  const { W, H, seed, sun, shore, boats, layers, bases } = s,
    list = layers[part] ?? []
  return {
    W,
    H,
    seed,
    shore,
    sun: { x: sun.x, y: sun.y },
    boat: boats[0] && { y: boats[0].y, h: boats[0].h },
    top: Math.min(H, ...list.map((p) => p.y)),
    base: bases[part] ?? H,
  }
}

/* Work that order out, and sort the pixels by it. */
export function plan({ W, H, seed, shore, sun, boat, top, base }, part) {
  const n = noise(`${seed}/brush`).n,
    level = (v) => clamp(v, 0, 1),
    up = (y) => level((base - y) / (base - top)),
    side = part % 2
  const order =
    {
      sky: (x, y) => (Math.hypot(x - sun.x, (y - sun.y) * 1.5) / W) * 0.95 + (n(x * 0.02, y * 0.05, 1) - 0.5) * 0.4,
      water: (x, y) => ((y - shore) / (H - shore)) * 0.6 + n(x * 0.008, y * 0.22, 2) * 0.4, // long level strokes
      boat: (x, y) => ((boat.y + boat.h - y) / boat.h) * 0.75 + n(x * 0.2, y * 0.1, 3) * 0.25, // hull first, then up the masts
      4: (x, y) => up(y) * 0.75 + n(x * 0.07, y * 0.07, 4) * 0.25, // rock, trunk, then needles
    }[part] ?? ((x, y) => (side ? 1 - x / W : x / W) * 0.4 + (1 - up(y)) * 0.3 + n(x * 0.16, y * 0.018, 5 + part) * 0.3) // hills in upright strokes, each range from the other side
  return sorted(spread(W, H, 3, (x, y) => level(order(x, y))), W)
}

/* The band a pixel falls in, by `key`: when its wet edge passes. */
const bandOf = (key) => clamp(Math.floor(((key + WET / 2) / (1 + WET)) * BANDS), 0, BANDS - 1)

/* Turn an order into when each pixel's wet edge passes, its order less its share of the ragged edge, and sort the pixels into
   BANDS by that, so that each frame need only look at those the brush is passing. */
function sorted(order, W) {
  const key = new Float32Array(order.length),
    band = new Uint16Array(order.length),
    starts = new Uint32Array(BANDS + 1),
    pixels = new Uint32Array(order.length)
  for (let o = 0; o < order.length; o++) {
    key[o] = order[o] - bayer(o % W, (o / W) | 0) * WET
    starts[(band[o] = bandOf(key[o])) + 1]++
  }
  for (let i = 0; i < BANDS; i++) starts[i + 1] += starts[i]
  const next = starts.slice(0, BANDS)
  for (let o = 0; o < order.length; o++) pixels[next[band[o]]++] = o
  return { key, pixels, starts }
}

/* A mask over a W x H picture that follows the brush through `order`. */
const masked = (W, H, order, soft) => ({ order, soft, image: new ImageData(W, H), mask: new OffscreenCanvas(W, H), at: -1 })

/* Move a mask on to fraction `f`: solid where the brush has been. A soft one has no edge to its wash, so it rolls out like fog.
   A pixel only changes as its wet edge, or the full tone LAG behind it, goes by, so only the bands those passed are looked at. */
function follow(b, f) {
  if (b.at === f) return
  const reach = f * (1 + LAG + WET) - WET / 2,
    lo = Math.min(reach, b.reach),
    hi = Math.max(reach, b.reach)
  b.at = f
  b.reach = reach
  const rows = [Infinity, -1] // the first and last row set
  if (b.soft) wash(b, reach, lo - LAG, hi, rows)
  else {
    wash(b, reach, lo, hi, rows)
    wash(b, reach, lo - LAG, hi - LAG, rows)
  }
  const { width } = b.image,
    [top, bottom] = rows.map((o) => Math.floor(o / width))
  if (bottom >= top) b.mask.getContext('2d').putImageData(b.image, 0, 0, 0, top, width, bottom - top + 1) // only the rows the brush changed
}

/* Set the pixels of a mask whose wet edge lies between `lo` and `hi`, for the brush at `reach`, widening `rows`, the first and
   last pixel set, to take them in. */
function wash({ image, key, pixels, starts, soft }, reach, lo, hi, rows) {
  const px = new Uint32Array(image.data.buffer),
    to = starts[Math.min(BANDS, bandOf(hi) + 2)]
  for (let i = starts[Math.max(0, bandOf(lo) - 1)]; i < to; i++) {
    const o = pixels[i],
      left = reach - key[o]
    px[o] = (soft ? ease(0, LAG, left) * 255 : left > LAG ? 255 : left > 0 ? WASH : 0) << 24
    if (o < rows[0]) rows[0] = o
    if (o > rows[1]) rows[1] = o
  }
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
  inked(s, part, draw)
  if (part === 'water') afterglow(s) // the sun's light lies over the sky and water while they come in
}

/* Draw one part through its mask, as far as the brush has reached. */
function inked(s, part, draw) {
  const f = painted(s, part)
  if (f === 1) return draw()
  if (f === 0) return
  const { W, H } = s,
    made = (s.brush ??= {}),
    order = made[part] ? null : strokes(s, part)
  if (!made[part] && !order) return
  const b = (made[part] ??= { ...masked(W, H, null, part === 'sky'), ...order, reach: -1 }),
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
export function sunOf({ sun, shore, W, pads }) {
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
  return { art, left, top, shown: 0, sun, shore, W }
}

/* How far the sun has come, from 0 to 1, when the brush's clock says `ink`. */
export const risen = (ink) => clamp((ink + DAWN) / DAWN, 0, 1)

/* Draw a sun of `sunOf` or `sunAlone` as its enso is drawn and floods, `p` from 0 to 1 of the way, with its glow and path on the
   water: the first thing on bare paper, under the sky that is to come. */
export function dawnSun(rising, big, p) {
  light(rising, big, p, 0, 0, 'under')
}

/* Lay the sun's light over picture `s`'s sky and water while they come in, so the glow is not covered but eases into the sky's
   own glow, thinning away by dither, and the path on the water gives way to the real one as the water comes in. */
function afterglow(s) {
  const sky = painted(s, 'sky'),
    water = painted(s, 'water')
  if (s.ink !== undefined && s.alone && (sky < 1 || water < 1)) light(s.alone, s.big, risen(s.ink), sky, water, 'over')
}

const CREAM = 0xffd8f0ff // packed, towards which the glow's tones and the sun's pale wash are paled

/* Draw the sun's light, `p` of the way, as whole pixels into a canvas the size of the picture kept on `rising` under `key`. The
   sun itself is drawn only `under` the sky: the enso mask (enso.js) sweeps in clockwise from low on the left as the brush moves
   round, in the sun's deeper tone where the ink is full and lighter ones where it runs dry; then the middle fills with the
   sun's colours in a swirl winding inward from the ring, and the ring settles into the disc. A small, soft glow in two tones
   grows with it. As the sky comes in (`sky` from 0 to 1) the glow thins away into the sky's own; as the water comes in
   (`water`), the path on it does the same. */
function light(rising, big, p, sky, water, key) {
  if (!rising?.sun || p <= 0) return
  const { art, left, top, sun, shore, W } = rising,
    r = sun.r,
    drawn = clamp(p / ENSO, 0, 1), // how far through its time the stroke is
    filled = ease(ENSO, 1, p), // how far the swirl has filled in the middle
    halo = r * (1 + 0.6 * filled), // how far the glow reaches
    glow = filled * (1 - sky) ** 1.5, // how thick the glow is
    path = Math.round(filled * r * 2.4), // rows of the path on the water
    H = shore + Math.ceil(r * 2.4) + 3,
    side = art.width,
    own = (rising.px ??= pixels(art)),
    wet = (rising.wet ??= own.map((c) => (c >>> 24 ? mean([c], CREAM, 0.3) : 0))),
    tones = (rising.tones ??= [0.3, 0.6].map((t) => mean(own, CREAM, t))),
    rim = (rising.rim ??= own.map((c) => (c >>> 24 ? dim(c, 0.97) : 0))), // the disc, a little deeper where the ring lay
    inks = (rising.inks ??= [0, mean(own, CREAM, 0.4), mean(own, CREAM, 0.15), mean(own, CREAM, 0)]), // light, mid, full: all the disc's own colour, so the stroke is the sun's paint
    { side: es, mid, ink, stroke, swirl } = (rising.enso ??= ensoOver(r)),
    ex = Math.round(sun.x) - mid,
    ey = Math.round(sun.y) - mid,
    buf = (rising[key] ??= { c: new OffscreenCanvas(W, H), image: new ImageData(W, H), box: [0, 0, W - 1, H - 1] }),
    px = new Uint32Array(buf.image.data.buffer),
    box = [W, H, -1, -1] // the left, top, right and bottom of what is drawn this time
  /* Set the pixel at x, y to colour `c`. */
  const put = (x, y, c) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return
    px[y * W + x] = c
    if (x < box[0]) box[0] = x
    if (y < box[1]) box[1] = y
    if (x > box[2]) box[2] = x
    if (y > box[3]) box[3] = y
  }
  for (let y = buf.box[1]; y <= buf.box[3]; y++) px.fill(0, y * W + buf.box[0], y * W + buf.box[2] + 1) // clear the last
  const R = Math.ceil(r * 1.7),
    reach = drawn * drawn * (3 - 2 * drawn) // how far round the brush has gone, slow to set down and to lift
  for (let y = Math.max(0, Math.floor(sun.y - R)); y <= sun.y + R && y < shore; y++)
    for (let x = Math.floor(sun.x - R); x <= sun.x + R; x++) {
      const ax = x - left,
        ay = y - top,
        o = ay * side + ax,
        disc = ax >= 0 && ay >= 0 && ax < side && ay < side && own[o] >>> 24,
        i = x - ex,
        j = y - ey,
        q = i >= 0 && j >= 0 && i < es && j < es ? j * es + i : -1
      if (key !== 'under') {
        if (disc && filled === 1 && sky < 1) put(x, y, own[o]) // the sky's own sun would otherwise go down pale first
        if (disc) continue
      } else if (q >= 0 && (disc || ink[q])) {
        const sinking = filled > 0.6 + stroke[q] * 0.15, // the ring sinks into the disc the way it was drawn, then fades from it
          gone = filled > 0.8 + stroke[q] * 0.15,
          front = reach - stroke[q] // how long ago the brush passed: just now, the ink is still wet and pale
        if (ink[q] && front >= 0 && !sinking) put(x, y, inks[front < 0.03 ? Math.max(1, ink[q] - 1) : ink[q]])
        else if (disc && ink[q] >= 2 && sinking && !gone) put(x, y, rim[o])
        else if (disc && (gone || swirl[q] < filled * 1.1 - 0.02)) put(x, y, swirl[q] > filled * 1.1 - 0.07 ? wet[o] : own[o])
        if (disc) continue
      }
      const d = Math.hypot(x - sun.x, y - sun.y),
        u = (d - r) / (halo - r) // 0 at the sun's edge, 1 where the glow ends
      if (d > r && u < 1 && bayer(x, y) + 0.5 < glow * 0.35 * (1 - u)) put(x, y, tones[u < 0.45 ? 0 : 1])
    }
  for (let i = 0; i < path; i += 2) {
    const y = shore + 1 + i,
      reach = Math.round(r * (0.25 + 0.55 * (i / (r * 2.4))) * (0.7 + 0.3 * Math.sin(i * 2.3))),
      thick = (1 - i / (path + 1)) * (1 - water)
    for (let x = Math.round(sun.x) - reach; x <= Math.round(sun.x) + reach; x++) if (bayer(x, y) + 0.5 < thick) put(x, y, tones[i < r ? 0 : 1])
  }
  const [x0, y0, x1, y1] = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(box[i], buf.box[i]))
  buf.box = box
  if (x1 < x0 || y1 < y0) return
  buf.c.getContext('2d').putImageData(buf.image, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1)
  if (box[2] < box[0]) return
  const [w, h] = [box[2] - box[0] + 1, box[3] - box[1] + 1]
  page.g.imageSmoothingEnabled = false
  page.g.drawImage(buf.c, box[0], box[1], w, h, box[0] * big, box[1] * big, w * big, h * big)
}

/* The pixels of a canvas, packed. */
const pixels = (art) => new Uint32Array(art.getContext('2d').getImageData(0, 0, art.width, art.height).data.buffer)

/* Packed colour `c` with its red, green and blue each scaled by `k`: the same hue, darker. */
const dim = (c, k) => (0xff000000 | [0, 8, 16].reduce((all, i) => all | (Math.round(((c >>> i) & 255) * k) << i), 0)) >>> 0

/* The average colour of the solid pixels of `px`, packed, mixed `t` of the way towards packed colour `to`. */
function mean(px, to, t) {
  const sum = [0, 0, 0]
  let n = 0
  for (const v of px)
    if (v >>> 24) {
      for (let i = 0; i < 3; i++) sum[i] += (v >>> (i * 8)) & 255
      n++
    }
  const mix = (v, i) => (v / Math.max(1, n)) * (1 - t) + ((to >>> (i * 8)) & 255) * t
  return (0xff000000 | sum.reduce((all, v, i) => all | (Math.round(mix(v, i)) << (i * 8)), 0)) >>> 0
}

/* Two small pictures cut from the sky of picture `s`, for `round`: the sun's disc carried a little way out past its
   edge, and the glow round it carried a little way in. Each pixel near the edge takes the colour of the one along the
   same line from the sun's middle that is safely inside the disc, or safely outside it. */
function edged({ sun, shore, pads }) {
  const { x, y, r } = sun,
    left = Math.floor(x - r) - 3,
    top = Math.floor(y - r) - 3,
    side = Math.ceil(r * 2) + 8,
    cut = new OffscreenCanvas(side, side).getContext('2d', { willReadFrequently: true })
  cut.drawImage(pads.sky, -left, -top)
  const sky = new Uint32Array(cut.getImageData(0, 0, side, side).data.buffer),
    /* A picture of the pixels that `at` gives a distance from the middle to take their colour from. */
    made = (at) => {
      const image = new ImageData(side, side),
        px = new Uint32Array(image.data.buffer)
      for (let j = 0; j < side; j++)
        for (let i = 0; i < side; i++) {
          const [dx, dy] = [left + i - x, top + j - y],
            d = Math.hypot(dx, dy),
            to = at(d)
          if (to === undefined || top + j >= shore) continue
          const k = d ? to / d : 0,
            [u, v] = [Math.round(x + dx * k) - left, Math.round(y + dy * k) - top]
          if (u >= 0 && v >= 0 && u < side && v < side && top + v < shore) px[j * side + i] = sky[v * side + u]
        }
      const art = new OffscreenCanvas(side, side)
      art.getContext('2d').putImageData(image, 0, 0)
      return art
    }
  return { left, top, disc: made((d) => (d < r + 2 ? Math.min(d, r - 1.5) : undefined)), glow: made((d) => (d > r - 2.5 && d < r + 1.5 ? r + 1.6 : undefined)) }
}

/* Give the sun of picture `s`, already drawn with its sky, a clean round edge. A painted pixel is several of the screen's,
   so the edge it has shows as coarse steps. The glow is drawn over those, then the disc again inside a circle of finer
   ones. */
export function round(s) {
  const { sun, shore, big, pads } = s
  if (sun.r < 6) return
  const { g } = page,
    { left, top, disc, glow } = (pads.edged ??= edged(s)), // new colours bring new pads, and so a new one of these
    at = [left * big, top * big, disc.width * big, disc.height * big]
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(glow, ...at)
  g.beginPath()
  g.rect(0, 0, page.out.width, shore * big)
  g.clip()
  /* The circle is made of rows half a painted pixel high: still pixels, but with steps half the size. */
  const step = Math.max(1, Math.round(big / 2)),
    [x, y, r] = [(sun.x + 0.5) * big, (sun.y + 0.5) * big, sun.r * big]
  g.beginPath()
  for (let row = Math.floor((y - r) / step) * step; row < y + r; row += step) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - (row + step / 2 - y) ** 2)) / step) * step
    if (half) g.rect(Math.round(x) - half, row, half * 2, step)
  }
  g.clip()
  g.drawImage(disc, ...at)
  g.restore()
}

/* Start painting picture `s` over `from`, the one before. The change wells up in the middle of the sun, fills it, and
   goes on out from it in soft blobs, all as one wash. The order is worked out for every CELL x CELL painted pixels and blurred between. */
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
      order[o] = away < sun.r ? (SUN * away) / sun.r : SUN + (1 - SUN) * clamp(beyond + lumps(x, y) * 0.45 * Math.min(1, beyond * 5), 0, 1)
    }
  const same = s.seed === from.seed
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
  return past.age < 1
}

const BLOCK = 4 // the change is followed in blocks of this many of the mask's cells each way

/* How far the change has come in each block of a mask: 0 where none of the new picture shows yet, 2 where it is all there,
   and 1 along the edge between. The mask is blurred from one cell to the next, so a block also goes by the cells round it. */
function blocks({ width: W, height: H, data }) {
  const [w, h] = [Math.ceil((W - 1) / BLOCK), Math.ceil((H - 1) / BLOCK)],
    state = new Uint8Array(w * h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let [lo, hi] = [255, 0]
      for (let y = j * BLOCK; y <= Math.min(H - 1, (j + 1) * BLOCK); y++)
        for (let x = i * BLOCK; x <= Math.min(W - 1, (i + 1) * BLOCK); x++) {
          const a = data[(y * W + x) * 4 + 3]
          if (a < lo) lo = a
          if (a > hi) hi = a
        }
      state[j * w + i] = hi === 0 ? 0 : lo === 255 ? 2 : 1
    }
  return { state, w, h }
}

/* Keep what is drawn on `g` next to the one box, of blocks `side` screen pixels each, round all those that `keep` picks by
   their state. A plain box costs next to nothing to cut out, as any other shape would on every stroke. Returns whether
   there are any such blocks. */
function within(g, { state, w, h }, side, keep) {
  let [x0, y0, x1, y1] = [w, h, -1, -1]
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (!keep(state[j * w + i])) continue
      if (i < x0) x0 = i
      if (i > x1) x1 = i
      if (j < y0) y0 = j
      if (j > y1) y1 = j
    }
  if (x1 < 0) return false
  g.beginPath()
  const left = Math.max(page.from, x0 * side)
  g.rect(left, y0 * side, Math.max(0, (x1 + 1) * side - left), (y1 - y0 + 1) * side)
  g.clip()
  return true
}

/* Draw the old picture with `old`, then the new one with `draw` over it as far as the change has spread. Both are whole
   pictures, so each is drawn only in the box round where some of it will show: the new one only round the sun as the
   change sets off. */
export function over(s, past, old, draw) {
  const { out, g } = page,
    { image, mask, order } = past,
    side = CELL * s.big,
    f = reached(past)
  for (let o = 0; o < order.length; o++) image.data[o * 4 + 3] = ease(0, 1, (f - order[o]) / SOFT) * 255
  mask.getContext('2d').putImageData(image, 0, 0)
  const come = blocks(image),
    cut = (to, keep) => within(to, come, side * BLOCK, keep)
  g.save()
  if (cut(g, (state) => state < 2)) old()
  g.restore()
  Object.assign(page, { out: past.g.canvas, g: past.g })
  page.g.save()
  const some = cut(page.g, (state) => state > 0)
  if (some) {
    page.g.clearRect(0, 0, out.width, out.height)
    draw()
    page.g.globalCompositeOperation = 'destination-in'
    page.g.imageSmoothingEnabled = true
    page.g.drawImage(mask, -side / 2, -side / 2, mask.width * side, mask.height * side)
    page.g.globalCompositeOperation = 'source-over'
  }
  page.g.restore()
  Object.assign(page, { out, g })
  if (!some) return
  g.save()
  cut(g, (state) => state > 0)
  g.drawImage(past.g.canvas, 0, 0)
  g.restore()
}
