/* The water: reflections bent by the swell, the sun's path, and what the boat stirs up. */

import { painted } from './brush.js'
import { DIP, css } from './colour.js'
import { CLEAR, SPEED, clamp } from './materials.js'
import { page } from './page.js'
import { floatAt } from './tackle.js'

const COS = Float32Array.from({ length: 4096 }, (_, i) => Math.cos((i / 4096) * Math.PI * 2)),
  cos = (a) => COS[((a * 651.8986) | 0) & 4095] // quick cosine for the waves

/* How far the swell pushes one row of the water sideways, in picture pixels. Rows near the viewer move most. */
const swell = (s, row) => {
  const fine = s.H / 320,
    y = s.shore + row,
    near = (row + 3) / (s.H - s.shore)
  return (
    (Math.sin((y * 0.42) / fine - s.t * 1.1) + 0.6 * Math.sin((y * 1.1) / fine + s.t * 0.8)) * (0.3 + near * 2.1) * fine
  )
}

/* Light on the water: the sun's broken path goes into `path`; long bright ripples, and flashes where a wave is tilted just
   right to bounce the sun at you, go into `top`. Flashes crowd under the sun and gusts decide which patches sparkle. */
export function sparkle(s) {
  const { W, H, shore, sun, gust, t } = s,
    { glint, warm } = s.look,
    [path, top] = s.sparks.map((i) => new Uint32Array(i.data.buffer)),
    thin = (c, a) => ((c & 0xffffff) | (a << 24)) >>> 0,
    lit = thin(warm, 184),
    fine = H / 320,
    deep = H - shore
  for (let y = shore; y < H; y++) {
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
      top.fill(mark ? thin(mark, 128) : 0, o + c, end)
    }
  }
  s.pads.sparks ??= s.sparks.map((i) => new OffscreenCanvas(i.width, i.height))
  s.pads.sparks.forEach((c, i) => c.getContext('2d').putImageData(s.sparks[i], 0, 0))
}

/* The boat as it looks right now; only its flag changes. */
export const boatNow = (s) => s.boats[((s.t * 7) | 0) % s.boats.length]

/* How far the boat rides up or down on the swell. It is never rounded, so the boat glides; all that is aboard must move with it. */
export const bob = (s) => ((Math.sin(s.t * 0.8) + Math.sin(s.t * 1.3 + 1) * 0.25) * s.H) / 400

/* Extra water reflected past each side of the view, so the swell never pulls in an empty edge. */
export const SPILL = 12

/* Draw the water: every piece upside down exactly where it stands now, then each row pushed sideways by the swell. */
export function reflect(s) {
  const { big, W, shore, pads } = s,
    { glass } = pads,
    m = glass.getContext('2d'),
    wide = glass.width,
    deep = glass.height,
    still = (c, x = 0, w = wide) => {
      m.imageSmoothingEnabled = false
      m.drawImage(c, x, 0, w, deep)
    }
  const echo = (p, k, gone, dy = 0) => {
    m.globalAlpha = painted(s, k === 5 ? 'boat' : k)
    const x = (p.x - gone + SPILL) * big
    m.imageSmoothingEnabled = true
    if (x < wide && x + p.echo.width > 0) m.drawImage(p.echo, x, (Math.max(0, s.bases[k] - shore) + dy) * big)
  }
  m.globalAlpha = 1
  still(pads.pool)
  s.layers.forEach((list, k) => {
    if (k === 3) {
      m.globalAlpha = 1
      still(pads.sparks[0], SPILL * big, W * big)
    }
    for (const p of list) echo(p, k, s.sail * SPEED[k])
    if (pads.damp[k]) still(pads.damp[k])
  }) // near land stands in the sun's path
  if (s.ready) {
    m.save()
    m.beginPath()
    m.rect(0, (s.bases[5] - shore) * big, wide, deep)
    m.clip()
    echo(boatNow(s), 5, 0, -bob(s) - DIP)
    m.restore()
  }
  for (let row = 0, y = 0; y < deep; row++, y += big)
    page.g.drawImage(
      glass,
      SPILL * big + Math.round(swell(s, row) * big),
      y,
      page.out.width,
      big,
      0,
      shore * big + y,
      page.out.width,
      big,
    )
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
