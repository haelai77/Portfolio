/* The water: reflections bent by the swell, the sun's path, and what the boat stirs up. */

import { painted } from './brush.js'
import { DIP, css, mirrored } from './colour.js'
import { CLEAR, SPEED, clamp } from './materials.js'
import { page } from './page.js'
import { rng } from './random.js'
import { floatAt } from './tackle.js'

const COS = Float32Array.from({ length: 4096 }, (_, i) => Math.cos((i / 4096) * Math.PI * 2)),
  cos = (a) => COS[((a * 651.8986) | 0) & 4095] // quick cosine for the waves

/* How far the swell pushes one row of the water sideways, in picture pixels. Rows near the viewer move most. */
const swell = (s, row) => {
  const fine = s.H / 320,
    near = (row + 3) / (s.H - s.shore),
    slab = Math.max(1, Math.round((1 + near * 3) * fine)), // rows move together in slabs, thicker near the viewer, so edges step
    y = s.shore + row - (row % slab)
  return (
    (Math.sin((y * 0.42) / fine - s.t * 1.1) + 0.6 * Math.sin((y * 1.1) / fine + s.t * 0.8)) * (0.3 + near * 2.1) * fine
  )
}

/* Light on the water: the sun's broken path goes into `path`; long bright ripples, and flashes where a wave is tilted just
   right to bounce the sun at you, go into `top`. Flashes crowd under the sun and gusts decide which patches sparkle. Only the
   rows from `from` to `to` of the way down the water are redone, so the work can be shared out over more than one frame. */
export function sparkle(s, from = 0, to = 1) {
  const { W, H, shore, sun, gust, t } = s,
    { glint, warm } = s.look,
    [path, top] = s.sparks.map((i) => new Uint32Array(i.data.buffer)),
    thin = (c, a) => ((c & 0xffffff) | (a << 24)) >>> 0,
    lit = thin(warm, s.look.rain ? 84 : 184), // through rain the sun's path is faint
    fine = H / 320,
    deep = H - shore,
    [first, last] = [from, to].map((f) => shore + Math.round(f * deep))
  for (let y = first; y < last; y++) {
    const near = (y - shore + 3) / deep,
      far = 1 / near,
      Z = far * 9,
      cell = Math.round((near < 0.25 ? 2 : near < 0.6 ? 3 : 5) * fine),
      stretch = (0.05 * far + 0.035) / fine,
      streak = gust.n(y * 0.83, 40) > 0.74,
      past = s.sail * (0.2 + near * 3)
    for (let c = 0; c < W; c += cell) {
      let mark = 0
      if (Math.abs(c - sun.x) < W * 0.3) {
        // only water near the sun's path can flash, so only that part needs the waves
        const X = (c - W / 2) * stretch,
          rough = clamp((gust.n(X * 0.14 + t * 0.12, Z * 0.2 + t * 0.05) - 0.12) * 1.5, 0.25, 1),
          a = cos(X * 0.55 + Z * 2.1 - t * 1.5 + 900),
          b = cos(X * -0.8 + Z * 3.3 - t * 2.1 + 901.7),
          d = cos(X * 1.7 + Z * 5.2 - t * 3.1 + 904),
          e = cos(X * 2.9 - Z * 7.7 - t * 4.3 + 4000)
        const across = (a * 0.3 - b * 0.45 + d * 0.5 + e * 0.6) * rough,
          along = (a * 0.5 + b * 0.55 + d * 0.45 - e * 0.4) * rough,
          aim = ((c - sun.x) / W) * (6.5 - near * 2)
        if ((across - aim) ** 2 * 5 + (along - 0.62) ** 2 * 7 < 0.2) mark = warm
      }
      const dx = Math.abs(c - sun.x) / (sun.r * (0.3 + near * 1.5)),
        glow =
          dx < 1 && near > 0.1 // the first of it is lost in the mist
            ? gust.n((c * 0.09) / fine / (0.5 + near) + t * 0.5, (y * 0.55) / fine + t * 0.7) <
              (1 - dx) * (0.95 - near * 0.3)
            : false // sun path: broken dashes, narrow far off and wide close by
      if (!mark && streak && gust.n(((c + past) * 0.05) / fine / (0.4 + near), y * 3.1) > 0.84) mark = glint
      const o = (y - shore) * W,
        end = o + Math.min(W, c + cell)
      path.fill(glow ? lit : 0, o + c, end)
      top.fill(mark ? thin(mark, s.look.rain ? 72 : 128) : 0, o + c, end)
    }
  }
  const [row0, rows] = s.pads.sparks ? [first - shore, last - first] : [0, deep] // new canvases need every row
  s.pads.sparks ??= s.sparks.map((i) => new OffscreenCanvas(i.width, i.height))
  s.pads.sparks.forEach((c, i) => c.getContext('2d').putImageData(s.sparks[i], 0, 0, 0, row0, W, rows))
  if (to === 1) s.pads.sparks.turn = (s.pads.sparks.turn ?? 0) + 1 // all of it is new: the reflection shows it from now
}

/* The boat as it looks right now; only its flag changes. */
export const boatNow = (s) => s.boats[((s.t * 7) | 0) % s.boats.length]

/* How far the boat rides up or down. The lake is calm, so it sits still; kept as one place to change if it ever should move. */
export const bob = () => 0

/* Extra water reflected past each side of the view, so the swell never pulls in an empty edge. */
export const SPILL = 12

/* The rows of the water that the reflection of range k's bank of mist can reach, [first, last]: from the foot of the range
   down to where the water shows the top of the bank. Below that its picture is clear. */
function damped(s, k) {
  const base = s.bases[k],
    first = Math.max(0, base - s.shore)
  let last = first - 1
  while (last + 1 < s.H - s.shore && mirrored(s, last + 1, base) >= s.tops[k]) last++
  return [first, last]
}

/* Draw the water: every piece upside down exactly where it stands now, then each row pushed sideways by the swell. */
export function reflect(s) {
  const { big, W, shore, pads } = s,
    { glass } = pads,
    m = glass.getContext('2d'),
    wide = glass.width,
    deep = glass.height,
    still = (c) => {
      m.imageSmoothingEnabled = false
      m.drawImage(c, 0, 0, wide, deep)
    },
    /* The sun's path, only as wide as `sparkle` can make it. */
    path = (c) => {
      const reach = s.sun.r * 1.85,
        x0 = Math.max(0, Math.floor(s.sun.x - reach)),
        x1 = Math.min(W, Math.ceil(s.sun.x + reach + (5 * s.H) / 320) + 1)
      m.imageSmoothingEnabled = false
      m.drawImage(c, x0, 0, x1 - x0, c.height, (SPILL + x0) * big, 0, (x1 - x0) * big, deep)
    },
    /* The reflection of a bank of mist, only over the rows it can reach. */
    misty = (c, k) => {
      const [first, last] = ((s.damped ??= [])[k] ??= damped(s, k))
      m.imageSmoothingEnabled = false
      if (last >= first) m.drawImage(c, 0, first, c.width, last - first + 1, 0, first * big, wide, (last - first + 1) * big)
    }
  const echo = (p, k, gone, dy = 0) => {
    m.globalAlpha = painted(s, k === 5 ? 'boat' : k)
    const x = (p.x - gone + SPILL) * big
    m.imageSmoothingEnabled = true
    if (x < wide && x + p.echo.width > 0) m.drawImage(p.echo, x, (Math.max(0, s.bases[k] - shore) + dy) * big)
  }
  /* Putting the still water together is most of the work of a frame, and the swell moves it far more often than it
     changes. So it is only put together again each time the sun's path is redone, about fifteen times a second, and takes
     in then how far the land has slid by and how the flag flies; and at once whenever land comes or goes or the brush
     moves on. In between, the one already made is used again. */
  const now = [page.from, pads.sparks.turn, s.ready, painted(s, 'boat'), ...s.layers.flatMap((list, k) => [list.length, list[0]?.x, painted(s, k)])].join()
  if (glass.now !== now) {
    glass.now = now
    m.save()
    m.beginPath()
    m.rect(page.from, 0, wide, deep) // the swell never pulls in more than the spill, which is as much to the right again
    m.clip()
    m.globalAlpha = 1
    still(pads.pool)
    s.layers.forEach((list, k) => {
      if (k === 3) {
        m.globalAlpha = 1
        path(pads.sparks[0])
      }
      for (const p of list) echo(p, k, s.sail * SPEED[k])
      if (pads.damp[k]) misty(pads.damp[k], k)
    }) // near land stands in the sun's path
    if (s.ready) {
      m.save()
      m.beginPath()
      m.rect(0, (s.bases[5] - shore) * big, wide, deep)
      m.clip()
      echo(boatNow(s), 5, 0, -bob(s) - DIP)
      m.restore()
    }
    m.restore()
  }
  for (let row = 0, y = 0; y < deep; ) {
    const shift = Math.round(swell(s, row)) // whole pixels, so the reflection breaks into steps rather than bending
    let rows = 1
    while (y + rows * big < deep && Math.round(swell(s, row + rows)) === shift) rows++ // rows pushed alike go in one copy
    page.g.drawImage(glass, (SPILL + shift) * big, y, page.out.width, rows * big, 0, shore * big + y, page.out.width, rows * big)
    row += rows
    y += rows * big
  }
  shimmer(s)
}

/* The colour-cycling loop, as in Mark Ferrari's water: each step is a shade laid over the water, from slightly dark through
   nothing to slightly light and back. A pixel keeps its place and only walks through these, starting at its own phase. */
const LOOP = [0, 0, 0, 0.45, 1, 0.45, 0, 0, 0, -0.4, -0.75, -0.4],
  NONE = 255 // a pixel outside every ripple

/* Lay the open water out in thin ripples, once per picture: dashes along each row, long and spaced out near the viewer, short and
   crowded towards the horizon, with their ends broken up in a checker. Each pixel gets the phase it starts the loop at. Phases
   fall back a step every few rows of depth, so a light band seems to roll slowly in towards the viewer. */
function phases(s) {
  const { W, H, shore } = s,
    deep = H - shore,
    fine = H / 320,
    r = rng(`${s.seed}`, 'shimmer'),
    map = new Uint8Array(W * deep).fill(NONE),
    n = LOOP.length
  for (let y = 1; y < deep; y++) {
    const near = (y + 3) / deep,
      z = 1 / near, // distance into the picture
      long = (4 + near * 34) * fine,
      gap = (3 + near * 16) * fine,
      every = near < 0.2 ? 1 : near < 0.5 ? 2 : 3 // nearer, fewer rows carry a ripple, so they read as spaced out
    if (y % every) continue
    for (let x = -Math.round(r() * gap); x < W; ) {
      const size = Math.round(long * (0.5 + r())),
        start = (((-z * 2.2 + r() * 2.5) % n) + n) % n, // shared by the dash: the roll in from the horizon, loosely kept
        frayed = Math.max(1, Math.round(size * 0.18))
      for (let i = 0; i < size; i++) {
        const c = x + i
        if (c < 0 || c >= W) continue
        const end = Math.min(i, size - 1 - i)
        if (end < frayed && (c + y + (end < frayed / 2 ? 0 : 1)) & 1) continue // dithered ends
        map[y * W + c] = Math.floor(start + i / (size * 0.9)) % n // the far end runs a step ahead, so light slides along it
      }
      x += size + Math.round(gap * (0.4 + r() * 1.2))
    }
  }
  return map
}

/* Cycle the ripples: map every pixel's phase and the time through the loop, blending between steps so it moves smoothly, and lay
   the result over the water in soft light, which darkens and lightens what is under it, the reflections most of all.
   Only the small table of shades is worked out each time; the pixels are a straight lookup, redone about 15 times a second. */
function shimmer(s) {
  const { W, H, shore, big, pads } = s,
    deep = H - shore,
    step = s.t * 1.6, // steps a second: a full loop takes about seven
    now = Math.floor(step * 10)
  if (!pads.shimmer) {
    s.phase = phases(s)
    s.ripple = new ImageData(W, deep)
    pads.shimmer = new OffscreenCanvas(W, deep)
  }
  if (s.rippled !== now) {
    s.rippled = now
    const n = LOOP.length,
      k = Math.floor(step),
      f = step - k,
      shade = new Uint32Array(256), // phase -> shade; NONE stays clear
      px = new Uint32Array(s.ripple.data.buffer),
      map = s.phase
    for (let p = 0; p < n; p++) {
      const v = LOOP[(p + k) % n] * (1 - f) + LOOP[(p + k + 1) % n] * f,
        g = Math.round(128 + v * 100)
      shade[p] = Math.abs(v) < 0.04 ? 0 : (g | (g << 8) | (g << 16) | (255 << 24)) >>> 0
    }
    for (let o = 0; o < map.length; o++) px[o] = shade[map[o]]
    pads.shimmer.getContext('2d').putImageData(s.ripple, 0, 0)
  }
  page.g.save()
  page.g.globalCompositeOperation = 'soft-light'
  page.g.globalAlpha = 1
  page.g.imageSmoothingEnabled = false
  page.g.drawImage(pads.shimmer, 0, shore * big, W * big, deep * big)
  page.g.restore()
}

/* Rings on the water round the fishing float. They widen, fade and fall behind as the boat pulls it along. */
export function ripples(s) {
  const { big } = s,
    x = floatAt(s) + 1,
    y = s.bases[5],
    size = s.H / 460,
    dash = (from, to, row) =>
      page.g.fillRect(Math.round(x + from) * big, (y + row) * big, Math.max(1, Math.round(to - from)) * big, big)
  for (const start of [0, 0.5]) {
    const age = (s.t * 0.45 + start) % 1,
      half = (3 + age * 9) * size,
      back = -age * 7 * size
    page.g.globalAlpha = 1 - age
    page.g.fillStyle = css(s.look.glint)
    dash(back - half, back - half * 0.5, 0)
    dash(back + half * 0.5, back + half, 0)
    page.g.fillStyle = css(s.look.birds[0])
    dash(back - half * 0.6, back + half * 0.6, 1)
  }
  page.g.globalAlpha = 1
}

/* The boat's wake: a long low wave leaving the bow and coming slowly toward us, and a little churned water behind the stern.
   Each is a row of short strokes, bright with a shaded foot, that stay put on the water while the boat sails on. */
export function wake(s) {
  const { big, t } = s,
    { stern, bow } = boatNow(s),
    y = s.bases[5] + 1,
    long = bow - stern,
    gone = s.sail * SPEED[4]
  for (const [from, reach, slope, count] of [
    [bow, long * 2, 0.13, 34],
    [stern, long * 1.3, 0.03, 16],
  ])
    for (let i = 0; i < count; i++) {
      const d = ((i * reach) / count + gone) % reach,
        wide = 2 + ((i * 7) % 5) + d * 0.05,
        row = Math.round(d * slope + (((i * 5) % 3) - 1) * (0.4 + d * 0.012)),
        x = Math.round((from - d - wide) * big),
        shown = (1 - d / reach) * Math.min(1, d / 8) * (0.75 + 0.25 * Math.sin(t * 1.3 + i * 2))
      if (row < 0) continue
      page.g.globalAlpha = shown * 0.95
      page.g.fillStyle = css(s.look.glint)
      page.g.fillRect(x, (y + row) * big, Math.round(wide * big), big)
      page.g.globalAlpha = shown * 0.4
      page.g.fillStyle = css(s.look.birds.at(-1))
      page.g.fillRect(x + big, (y + row + 1) * big, Math.round(wide * big), big)
    }
  page.g.globalAlpha = 1
}

/* Where a piece of land stands in the water: the stretches of its bottom row that are solid, in its own columns. */
function feet(p, base) {
  const row = Math.min(p.h - 1, base - p.y - 1) * p.w,
    found = []
  for (let x = 0; x < p.w; x++) {
    if (p.t[row + x] === CLEAR) continue
    if (found.length && x - found.at(-1)[1] < 6) found.at(-1)[1] = x
    else found.push([x, x])
  }
  return found.filter(([a, b]) => b - a > 8)
}

/* Water lapping at a rock: loose ripples that leave its foot, stretch as they come toward us, and fade. Each keeps its own
   time, length and place, and turns up somewhere else next time, so they never line up into a seam. */
export function lap(s, p, k) {
  const { big, t } = s,
    size = (s.H / 460) * (k === 4 ? 1 : 0.6),
    base = s.bases[k],
    left = p.x - s.sail * SPEED[k]
  p.feet ??= feet(p, base)
  for (const [a, b] of p.feet)
    for (let i = 0, many = (b - a) / (8 * size); i < many; i++) {
      const own = s.gust.n(i, a + 5),
        clock = t * (0.1 + own * 0.08) + own * 50,
        age = clock % 1,
        luck = (key) => s.gust.n(i + key * 97, Math.floor(clock)),
        wide = (3 + luck(1) ** 2 * 22) * size * (0.6 + age * 0.7),
        spot = a + (b - a) * (luck(2) * 1.2 - 0.1),
        x = Math.round((left + spot - wide / 2) * big),
        y = (base + 1 + p.dips[Math.round(clamp(spot, a, b))] + Math.round(age ** 1.3 * 17 * size)) * big,
        shown = Math.sin(Math.PI * age) * (k === 4 ? 0.75 : 0.45)
      page.g.globalAlpha = shown
      page.g.fillStyle = css(s.look.glint)
      page.g.fillRect(x, y, Math.round(wide * big), big)
      page.g.globalAlpha = shown * 0.25
      page.g.fillStyle = css(s.look.birds.at(-1))
      page.g.fillRect(x + big * 2, y + big, Math.round(wide * 0.8 * big), big)
    }
  page.g.globalAlpha = 1
}
