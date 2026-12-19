/* Rain, laid over any theme. What it does to the colours (far land greyed into the sky, a veiled sun, a softer and more broken
   reflection, thicker mist, an overcast) is worked out once, when the picture is coloured. Each frame only draws the falling
   streaks, in three depths, and the rings where drops meet the water: small plain fills, a few colours a frame. */

import { SPEED } from './materials.js'
import { page } from './page.js'
import { rng } from './random.js'

/* How far a streak leans for each row it falls, about 11 degrees off upright, and so how many rows it keeps to one column. */
const LEAN = 0.2,
  RUN = 1 / LEAN

/* Each depth: which range it is drawn after, how many streaks for each 10 000 pixels of view, how fast they fall in painted
   pixels a second for each unit of view height, how long they are in the same unit, and how strongly they show. */
export const SHEETS = [
  { k: 1, many: 6.4, fall: 44, long: 3.4, shown: 0.3 },
  { k: 3, many: 3.6, fall: 70, long: 7.5, shown: 0.42 },
  { k: 5, many: 1.2, fall: 104, long: 13, shown: 0.58 },
]

/* The streaks of one depth, three numbers each: where it starts, across and down, and its own speed. They come from the seed,
   so a still picture always shows the same scattering. A narrow view gets a few more for its size, as it has so few. */
function drops(s, i) {
  const r = rng(s.seed, `drops${i}`),
    list = new Float32Array(Math.round((s.W * s.H * SHEETS[i].many * (s.calm ? 1 : 1.1)) / 10000) * 3)
  for (let o = 0; o < list.length; o += 3) {
    list[o] = r() * (s.W + 8)
    list[o + 1] = r() * s.H * 1.1
    list[o + 2] = 0.8 + r() * 0.4
  }
  return list
}

/* Draw every streak of `list` in the colour and strength now set, `aside` columns from its own. Each is one painted pixel
   wide and steps a column to the right every few rows up, so it slants the way it falls. */
function runs(g, list, { W, H, big, t }, rows, speed, gone, aside) {
  const tall = H + rows + 4,
    wide = W + 8
  for (let o = 0; o < list.length; o += 3) {
    const y = (list[o + 1] + t * speed * list[o + 2]) % tall,
      X = Math.round(((((list[o] - y * LEAN - gone) % wide) + wide) % wide) - 4) + aside,
      Y = Math.round(y)
    for (let a = 0, j = 0; a < rows; a += RUN, j++) {
      const n = Math.min(RUN, rows - a)
      g.fillRect((X + j) * big, (Y - a - n) * big, big, n * big)
    }
  }
}

/* Draw the rain falling at the depth of range k, the land of that depth having slid by. Every streak is a light run with a
   run of shade against its right side: the light shows over dark rock, the shade over pale sky, and over what lies between
   the two read together. Each tone goes down in one pass, so the colour is set only twice for a depth. */
export function rainfall(s, k) {
  const g = page.g,
    U = s.H / 300,
    [light, shade] = s.look.streak,
    kept = (s.pads.drops ??= SHEETS.map((_, i) => drops(s, i)))
  for (let i = 0; i < SHEETS.length; i++) {
    const { fall, long, shown } = SHEETS[i]
    if (SHEETS[i].k !== k) continue
    const rows = Math.round(long * U),
      gone = s.sail * (SPEED[Math.min(4, k)] ?? 0)
    g.globalAlpha = shown
    g.fillStyle = shade
    runs(g, kept[i], s, rows, fall * U, gone, 1)
    g.fillStyle = light
    runs(g, kept[i], s, rows, fall * U, gone, 0)
  }
  g.globalAlpha = 1
}

const RINGS = 16, // places a ring can be on a wide view; each rests for part of its time, so about twelve show at once
  STEPS = 5 // sizes a ring goes through as it widens and fades

/* The colours rings are drawn in, as CSS, kept so that no frame has to write them out again. */
const inks = (s, css) => (s.pads.rings ??= { dark: css(s.look.ring[0]), light: css(s.look.ring[1]) })

/* One flattened oval, `rx` painted pixels across its half and centred on (x, y), `shown` from 0 to 1. Its far half and its
   near half differ in tone, as the two sides of a small wave do. Each row is the pixels the outline
   crosses, on both sides, or one run straight across at the top and bottom. */
function oval(g, x, y, rx, shown, { light, dark }, big) {
  const ry = Math.max(1, Math.round(rx * 0.3)),
    half = (d) => Math.round(rx * Math.sqrt(1 - (d / (ry + 0.5)) ** 2))
  for (let d = -ry; d <= ry; d++) {
    const a = Math.abs(d),
      to = half(a),
      from = a === ry ? -to : Math.min(to, half(a + 1) + 1)
    g.globalAlpha = shown
    g.fillStyle = d < 0 ? dark : light
    g.fillRect((x - to) * big, (y + d) * big, (to - from + 1) * big, big)
    if (a < ry) g.fillRect((x + from) * big, (y + d) * big, (to - from + 1) * big, big)
  }
}

/* Rings where drops meet the water: ovals that widen and fade in a few steps, a second one following inside the first, then
   turn up somewhere else. A new one starts with a speck of spray. They are larger and brighter toward the viewer, and none lie at the far shore. `css` turns a packed
   colour into CSS. */
export function rings(s, css) {
  const { W, H, shore, big, t, gust } = s,
    g = page.g,
    deep = H - shore,
    hues = inks(s, css),
    many = s.calm ? RINGS : 10 // a narrow view has less water to put them on
  for (let i = 0; i < many; i++) {
    const own = gust.n(i * 7 + 3, 91),
      clock = t * (0.42 + own * 0.2) + own * 50,
      turn = Math.floor(clock),
      age = (clock - turn) / 0.75
    if (age >= 1) continue // resting
    const step = Math.floor(age * STEPS),
      near = 0.2 + gust.n(i + 194, turn) * 0.78,
      x = Math.round(gust.n(i + 97, turn) * W),
      y = shore + Math.round(near * deep),
      rx = (4 + step * 3.5) * (H / 460) * (0.3 + near * 1.3),
      shown = (1 - (step / STEPS) * 0.6) * (0.65 + near * 0.35)
    oval(g, x, y, rx, shown, hues, big)
    if (step > 1) oval(g, x, y, rx * 0.45, shown * 0.7, hues, big)
    if (step) continue
    g.fillStyle = hues.light // the drop itself, thrown up for a moment where it lands
    g.fillRect(x * big, (y - 3) * big, big, 2 * big)
  }
  g.globalAlpha = 1
}
