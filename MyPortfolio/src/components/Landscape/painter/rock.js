/* Karst cliffs, pixel by pixel: fluted rock in ink tones, the bushes that grow on it, and the needles of its pines. */

import { BARK, CLEAR, LEAF, SCRUB, clamp, ease } from './materials.js'
import { rng } from './random.js'

/* The shapes a mountain can take. `rise`: how high it stands at `u`, -1 to 1 across, given its `power`. `half`: how wide it is
   at depth d below the top, which every line on it follows. `crag`: how broken its skyline is. `fold`: how deeply it is
   creased from the summit down. `grow`: how much grows on it. */
const SWEEP = 3.6, // how full the peak's shoulders are: higher squares them off, below about 2.6 the summit comes to a point
  FLARE = 1 / (1 + 2.1 ** SWEEP)
const FORMS = {
  // a sheer pillar, blocky or rounded
  block: {
    rise: (u, power) => Math.max(0, 1 - u ** power) ** 0.72,
    half: (d) => 0.42 + 0.58 * d ** 0.75,
    crag: 1,
    fold: 0.4,
    grow: 1,
  },
  // a peak whose slopes sweep out to a wide foot
  peak: {
    rise: (u) => (1 / (1 + Math.abs(2.1 * u) ** SWEEP) - FLARE) / (1 - FLARE),
    half: (d) => Math.max(0.14, (1 / Math.max(FLARE, 1 - d * (1 - FLARE)) - 1) ** (1 / SWEEP) / 2.1),
    crag: 0.45,
    fold: 1,
    grow: 0.45,
  },
  // a smooth round hill, as limestone country has in the distance
  dome: {
    rise: (u) => Math.max(0, 1 - u ** 2.5) ** 0.85,
    half: (d) => Math.max(0.22, (1 - (1 - d) ** (1 / 0.85)) ** (1 / 2.5)),
    crag: 0.25,
    fold: 0.6,
    grow: 0.6,
  },
}

/* Shape a buttress: its skyline, broken by crags and by the crowns of trees along the top. */
export function buttress(n, r, { x, base, w, h, power, deep, form = 'block' }, U) {
  const { rise, crag } = FORMS[form]
  const id = r() * 800,
    top = new Float32Array(Math.ceil(w) + 1),
    x0 = Math.round(x - w / 2),
    skew = (r() - 0.5) * 0.5
  for (let i = 0; i < top.length; i++) {
    let u = (i / w) * 2 - 1
    u = u < skew ? (u - skew) / (1 + skew) : (u - skew) / (1 - skew)
    const bell = rise(Math.abs(u), power),
      q = i / U
    const step = bell * 4.5 + n(q * 0.02 + id, 8, 6),
      ledge = (Math.floor(step) + ease(0.55, 1, step % 1) - n(q * 0.02 + id, 8, 6)) / 4.5 // shoulders: the side climbs in broken steps
    top[i] =
      base -
      h *
        clamp(
          (bell * (1 - crag * 0.55) + ledge * crag * 0.55) *
            (1 + ((n(q * 0.028 + id, 1, 1) - 0.5) * 0.42 + (n(q * 0.09 + id, 2, 2) - 0.5) * 0.16) * (0.4 + crag * 0.6)),
          0,
          1.15,
        ) -
      (n(q * 0.33 + id, 3, 3) ** 2 + n(q * 0.9, 4, 4) * 0.4) *
        4.5 *
        U *
        (0.35 + deep * 0.65) *
        (0.3 + crag * 0.7) *
        Math.min(1, bell * 3)
  }
  return { x, x0, base, w, h, top, id, deep, form, skew: form === 'block' ? 0 : skew }
}

/* One round crown of a bush or tree: light on top toward the sun, dark beneath, in four flat `tones` with a scalloped edge. */
export function crown(t, W, H, n, x, y, size, lit, tones, floor, flat = 1) {
  const reach = Math.ceil(size * 1.5),
    id = x * 1.7 + y
  for (let dy = -reach; dy <= reach; dy++)
    for (let dx = -reach; dx <= reach; dx++) {
      const X = x + dx,
        Y = y + dy
      if (X < 0 || X >= W || Y < 0 || Y > floor || Y >= H) continue
      const u = dx / size,
        v = (dy / size) * 1.25 * flat,
        edge = n(u * (1.6 + flat) + id, v * 1.8, 21) - 0.5
      if (u * u + v * v > 1 + edge * 2.2) continue
      const light = -v * 0.8 + u * lit * 0.5 + edge * 0.9
      t[Y * W + X] = SCRUB + tones[light > 0.62 ? 3 : light > 0.12 ? 2 : light > -0.42 ? 1 : 0]
    }
}

/* Growth comes in three lights, in big patches, so a wooded slope has a bright side and a dark side before it has leaves. */
const GROWTH = [
    [0, 1, 2, 4],
    [0, 2, 4, 8],
    [2, 5, 8, 12],
  ],
  FAR = [
    [0, 1, 3, 5],
    [1, 3, 5, 8],
    [3, 5, 8, 11],
  ]

/* Bushes round the foot of a distant pine `tall` pixels high, rooted at (x, y), so its trunk rises out of the growth on the
   rock instead of standing on top of it. */
export function skirt(t, W, H, n, x, y, tall, size, lit) {
  const reach = tall * 0.32
  for (let dy = -tall * 0.1; dy < tall * 0.2; dy += size * 0.8)
    for (let dx = -reach; dx <= reach; dx += size * 1.1) {
      const X = Math.round(x + dx + (n(x + dx, dy, 25) - 0.5) * size),
        Y = Math.round(y + dy + (dx / reach) ** 2 * tall * 0.12 + (n(x + dx, dy, 26) - 0.5) * size),
        below = Math.round(Y + size)
      if (X < 0 || X >= W || below < 0 || below >= H || t[below * W + X] === CLEAR) continue // only where there is rock to grow on
      crown(t, W, H, n, X, Y, size * (0.8 + n(X, Y, 27) * 0.6), lit, GROWTH[dx * lit > -reach * 0.2 ? 2 : 1], H)
    }
}

/* Redraw a pine's pads as small crowns in the same hand as the hillside, each taking its light from the pad beneath it. */
export function needle(t, W, H, n, size, lit) {
  const pads = t.slice(),
    leaf = (x, y) => {
      const v = pads[y * W + x]
      return x >= 0 && x < W && v >= LEAF && v < BARK ? v - LEAF : -1
    }
  for (let y = 1, row = 0; y < H - 1; y += Math.max(2, size * 0.85), row++)
    for (let x = (row % 2) * size * 0.6; x < W; x += size * 1.25) {
      const X = Math.round(x + (n(x, y, 22) - 0.5) * size),
        Y = Math.round(y + (n(x, y, 24) - 0.5) * size * 0.9),
        v = leaf(X, Y)
      if (v < 0) continue
      const sky = [1, 2, 3].reduce((c, k) => c + (leaf(X, Math.max(0, Math.round(Y - k * size))) < 0 ? 1 : 0), 0)
      crown(t, W, H, n, X, Y, size * (0.8 + n(x, y, 23) * 0.7), lit, GROWTH[sky > 1 ? 2 : sky ? 1 : 0], H, 1.9)
    }
}

/* Redraw a front pine's pads as tufts: each a small dark heart with needles fanning up and outward from it, so the edge is
   ragged and the underside dark. A few holes show whatever was `under` the tree. */
export function bristle(t, under, W, H, n, size, lit) {
  const pads = t.slice(),
    leaf = (x, y) => {
      x = Math.round(x)
      y = Math.round(y)
      const v = x >= 0 && x < W && y >= 0 && y < H ? pads[y * W + x] : CLEAR
      return v >= LEAF && v < BARK ? 1 : 0
    }
  const hole = (x, y) =>
      n((x * 0.55) / size, (y * 0.8) / size, 41) > 0.72 && leaf(x, y - size * 1.2) && leaf(x, y + size * 1.2),
    put = (x, y, tone) => {
      x = Math.round(x)
      y = Math.round(y)
      if (x >= 0 && x < W && y >= 0 && y < H) t[y * W + x] = SCRUB + tone
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (leaf(x, y)) t[y * W + x] = hole(x, y) ? under[y * W + x] : SCRUB
  for (let gy = size; gy < H; gy += size * 0.95)
    for (let gx = 0; gx < W; gx += size * 1.15) {
      const x = gx + (n(gx, gy, 42) - 0.5) * size * 2,
        y = gy + (n(gx, gy, 43) - 0.5) * size * 1.8
      if (!leaf(x, y) || hole(x, y)) continue
      const sky = [1.5, 3, 4.5].reduce((c, k) => c + 1 - leaf(x, y - k * size), 0),
        out = [1.5, 3, 5].reduce((c, k) => c + leaf(x - k * size, y) - leaf(x + k * size, y), 0) / 3,
        tones = GROWTH[sky > 1 ? 2 : sky ? 1 : 0],
        many = 7
      for (let k = 0; k < many; k++) {
        // needles lean away from the middle of the pad
        const spread = (k / (many - 1)) * 2 - 1,
          a = -Math.PI / 2 + out * 0.75 + spread * 1.15,
          long = size * (0.9 + n(x + k * 9, y, 44) * 0.9),
          light = spread * lit * 0.6 + (n(x, y + k * 9, 45) - 0.5) * 1.4
        for (let d = 0; d <= long; d += 0.7)
          put(
            x + Math.cos(a) * d * 1.2,
            y + Math.sin(a) * d,
            tones[clamp(Math.round(0.6 + light + (d / long) * 1.6), 0, 3)],
          )
      }
    }
}

/* Where column i of a buttress is across it, -1 to 1 with 0 under the summit, and the column for such a place. */
const across = ({ w, skew }, i) => {
    const u = (i / w) * 2 - 1
    return (u - skew) / (u < skew ? 1 + skew : 1 - skew)
  },
  column = ({ w, skew }, u) => ((u * (u < 0 ? 1 + skew : 1 - skew) + skew + 1) / 2) * w

/* Folds in a mountain: ribs that start at the summit and fan out as they come down, splitting as they go. Returns the light
   each side of a rib catches, -1 to 1, and how much ink lies in the crease beside it. `s` is the place across, as a part of
   the width at depth d; `wide` is that width in pixels. On `sharp` (near) rock a crease runs straight and turns at corners,
   as a fracture does; far off it sweeps like a brush. */
function folds(n, s, d, id, wide, U, lit, sharp) {
  let light = 0,
    ink = 0
  for (const [many, from, to, z] of [
    [2.6, -1, 0, 61],
    [6.5, 0.12, 0.45, 62],
  ]) {
    const here = ease(from, to, d),
      at = s * many + ((sharp ? bent(n, s * 1.3 + id, d * 4, z) : n(s * 1.3 + id, d * 2.6, z)) - 0.5) * 2.2 + id,
      part = at - Math.floor(at),
      away = (Math.min(part, 1 - part) * wide) / many / U, // how far the nearest crease is
      press = n(Math.round(at) * 7.7 + id, d * 5, z + 4) // the brush presses and lifts
    light += Math.sin(part * 2 * Math.PI) * -lit * here * (z === 61 ? 0.62 : 0.38)
    ink = Math.max(ink, here * ease(0.3, 0.6, press) * clamp(0.6 + press * 1.7 * (1 - d * 0.5) - away, 0, 1))
  }
  return [light, ink]
}

/* Cracks in the rock. Most run down from the top: each starts thin, swells and fades out, leans with the rock and may fork.
   Rock breaks along joints, so a crack is a few straight runs meeting at corners, now and then stepping sideways along a
   bed. They darken whatever tone is there, so they are faint in the sun and deep in the shade, and the rock beside them
   catches the light. They crowd the shaded side and leave the sunny face nearly bare. */
function inkLines(t, W, H, n, rock, lit, U) {
  const { x0, base, w, h, top, id, deep, form } = rock,
    { half: width } = FORMS[form]
  const r = rng(Math.round(id * 1000), 'ink'),
    was = new Map(), // the tone of each cracked pixel before it was
    draw = (c, from, long, thick, drift, forks) => {
      const seed = r() * 900,
        steps = Math.max(4, long * h, Math.abs(drift) * w * 0.6) | 0
      let split = forks ? 0.3 + r() * 0.35 : 2,
        crest = null,
        run = 0, // which straight run this is
        next = 0, // the step at which the next run begins
        slope = 0, // pixels across per step, held for the whole run
        off = 0, // how far the runs have carried the crack off its line
        wet = 1, // how hard the brush presses on this run
        prev = null // the column one step up, to join a sideways step
      for (let k = 0; k < steps; k++) {
        const f = k / steps,
          d = from + f * long
        if (d > 1) return
        if (k >= next) {
          // a new straight run: a fresh lean, and now and then a step sideways along a bedding joint first
          const a = n(run * 1.7 + seed, 1, 31),
            b = n(run * 1.7 + seed, 3, 34)
          if (run && b > 0.7) off += (a < 0.5 ? -1 : 1) * (1.5 + (b - 0.7) * 12) * U * (0.5 + deep * 0.5)
          slope = Math.sign(a - 0.5) * Math.abs(a * 2 - 1) ** 2 * 0.6 // mostly near upright, now and then a steep slant
          wet = n(run * 2.3 + seed, 2, 32)
          next = k + (5 + n(run * 3.1 + seed, 4, 35) * 13) * U
          run++
        }
        off += slope
        const u = (c + drift * f) * width(d),
          i = Math.round(column(rock, u) + off)
        if (i < 0 || i >= top.length) return
        if (f > split) {
          split = 2
          draw(
            c + drift * f + (off * 2) / w / width(d),
            d,
            long * (1 - f) * (0.6 + r() * 0.5),
            thick * 0.7,
            drift + (r() < 0.5 ? -1 : 1) * (0.2 + r() * 0.25),
            0,
          )
        }
        const swell = Math.sin(Math.PI * Math.min(1, f * 0.85 + 0.12)) ** 0.7,
          half = (thick * swell * (0.5 + wet * 0.6)) / 2,
          y = Math.round((crest ??= top[i]) + d * h)
        if (y > base || y >= H || y < 0) continue
        const reach = Math.floor(half),
          lip = deep > 0.4 && wet > 0.4 ? -lit * (reach + 1) : 0,
          lo = Math.min(i, prev ?? i), // a sideways step is drawn along the row, so the corner is square
          hi = Math.max(i, prev ?? i)
        prev = i
        for (let X = x0 + lo - reach - 1; X <= x0 + hi + reach + 1; X++) {
          const at = X - x0,
            out = at < lo ? lo - at : at > hi ? at - hi : 0
          if (X < 0 || X >= W || at < 0 || at >= top.length || y < top[at]) continue
          const o = y * W + X
          if (out > reach) {
            if ((at < lo ? -out : out) === lip && !was.has(o)) t[o] = Math.max(0, t[o] - 2)
            continue
          }
          if (!was.has(o)) was.set(o, t[o])
          const depth = (1.1 + deep * 3.1) * swell * (0.6 + wet * 0.6) * (1 - (out / (half + 1)) * 0.5)
          t[o] = Math.min(15, Math.max(t[o], Math.round(was.get(o) + depth)))
        }
      }
    }
  for (let k = 0, many = (w / U) * (0.045 + deep * 0.06); k < many; k++) {
    const c = r() * 2 - 1,
      dark = c * lit < 0.1
    if (!dark && n(c * 3 + id, 5, 33) < 0.66) continue // the lit face keeps only a few cracks
    draw(
      c,
      r() < 0.65 ? r() * 0.06 : r() * 0.5,
      (0.22 + r() * 0.45) * (dark ? 1.2 : 0.7),
      (dark ? 1 + r() * 1.8 : 0.6 + r() * 0.8) * U * (0.4 + deep * 0.6),
      (r() - 0.5) * 0.4,
      r() < 0.6 ? 1 : 0,
    )
  }
  for (let k = 0, many = (w / U) * 0.012 * deep; k < many; k++) {
    const way = r() < 0.5 ? -1 : 1
    draw(
      r() * 1.6 - 0.8,
      0.12 + r() * 0.6,
      0.02 + r() * 0.05,
      (0.8 + r() * 1.2) * U * deep,
      way * (0.12 + r() * 0.22),
      0,
    )
  } // short slanting breaks, like ledges
}

/* How light the lumps in the rock make it at (c, v): a lump is bright on the side facing the sun and dark on the other. */
function relief(n, c, v, id, lit) {
  const lump = (q) => n(q * 0.07 + id, v * 0.026, 51) * 0.7 + n(q * 0.17 + id, v * 0.07, 52) * 0.3
  return lump(c - lit * 3) - lump(c + lit * 3)
}

/* Noise along `s` in straight runs that meet at corners, as rock breaks, rather than in smooth curves: the noise at each whole
   step of `s`, joined by straight lines. `q` is the other place it is read at. */
const bent = (n, q, s, z) => {
  const at = Math.floor(s),
    a = n(q, at, z)
  return a + (n(q, at + 1, z) - a) * (s - at)
}

/* Rock breaks into blocks: uneven columns, each snapped across at its own heights, on a slant. Returns how far the face of the
   block at (c, v) is turned toward the sun, -0.5 to 0.5, how much ink lies in the joint round it, and how much light its edge
   catches, 0 to 1. */
function blocks(n, c, v, id, lit) {
  const wander = (bent(n, c * 0.05 + id, v * 0.035, 71) - 0.5) * 2.6 + (bent(n, c * 0.2, v * 0.06 + id, 72) - 0.5) * 0.35,
    across = c * 0.085 + wander + id,
    column = Math.floor(across),
    x = across - column,
    own = n(column * 7.7 + id, 3, 73), // each column breaks in its own way
    down = v * (0.034 + own * 0.04) + (x - 0.5) * (own - 0.5) * 1.6 + (bent(n, v * 0.05, c * 0.16 + id, 74) - 0.5) * 0.35 + own * 9,
    row = Math.floor(down),
    y = down - row,
    face = n(column * 5.3 + id, row * 3.9, 75) - 0.5,
    side = Math.min(x, 1 - x) / 0.085, // how far the nearest joint is, down the side and along the break
    ledge = Math.min(y, 1 - y) / (0.034 + own * 0.04),
    held = ease(0.3, 0.42, n(c * 0.045 + id, v * 0.03, 76)), // joints close up in places
    ink = held * Math.max(clamp(1.5 - side, 0, 1), clamp(1.3 - ledge, 0, 1) * ease(0.3, 0.55, n(across * 1.7, row * 4.1, 77))),
    rim = held * Math.max((x < 0.5) === lit < 0 ? clamp(2.8 - side, 0, 1) : 0, y < 0.5 ? clamp(2.6 - ledge, 0, 1) * 0.8 : 0)
  return [face, ink, ink ? 0 : rim]
}

/* The depth at column X below which the rock in front blocks the sun: its outline, slid away from the sun and down. */
const shadowLine = (front, X, lit, U) => {
  let y = Infinity
  for (const b of front)
    for (let k = 1; k < 16 * U; k++) y = Math.min(y, (b.top[X + lit * k - b.x0] ?? Infinity) + k * 1.1)
  return y
}

/* Darken the rock just under anything growing on it, less and less going down. */
function underLeaves(t, W, X, from, to, reach) {
  for (let y = from, gap = reach; y <= to; y++) {
    const o = y * W + X
    if (t[o] >= 16) gap = 0
    else if (gap < reach) t[o] = Math.min(15, t[o] + Math.round(3.4 * (1 - gap++ / reach)))
  }
}

/* Where bushes could grow on a buttress, from the top down: spots in rows, each nudged a little by noise. `tones` is there only
   for the spots where one does grow, along the top and wherever a patch of noise is high, and says how well lit it is. */
export function* bushes(n, rock, lit, U, wild = 1, bare = null) {
  const { x0, base, w, h, top, id, deep, form } = rock,
    { grow } = FORMS[form],
    size = (1.1 + deep * 2.1) * U,
    peak = Math.min(...top)
  for (let y = peak, row = 0; y < base; y += size * 0.8, row++)
    for (let i = (row % 2) * size * 0.6; i < top.length; i += size * 1.2) {
      const at = clamp(Math.round(i + (n(i, y, 15) - 0.5) * size), 0, top.length - 1),
        q = at / U,
        v = y / U,
        u = (at / w) * 2 - 1,
        d = (y - top[at]) / h
      if (d < -0.004 || (bare && Math.abs(x0 + at - bare.x) < bare.r * (0.8 + n(i, y, 19) * 0.5))) continue
      const sunny = u * lit > -0.1,
        steep = Math.abs(top[Math.min(top.length - 1, at + 3)] - top[Math.max(0, at - 3)]) / 6,
        hang =
          ((0.06 + 0.34 * n(q * 0.06 + id, 7, 5) ** 2) * wild * grow) /
            (1 + Math.max(0, steep - 0.5) * (deep < 0.5 ? 3 : 1.3)) -
          Math.max(0, steep - 1.6) * 0.02,
        patch = n(q * 0.045 + id, v * 0.05, 8) * 0.7 + n(q * 0.15 + id, v * 0.15, 9) * 0.3
      const grows = d < hang || patch > 0.75 + (1 - grow) * 0.12 - (sunny ? 0 : 0.1) - (d > 0.93 ? 0.14 : 0),
        light = () =>
          Math.round(
            (sunny ? 1.6 : 0.5) +
              (n(q * 0.05, v * 0.05 + id, 18) - 0.5) * 2.4 +
              relief(n, q, v * 2.5, id + 40, lit) * 3 -
              (d > 0.5 ? 0.5 : 0),
          )
      yield {
        x: x0 + at,
        y: Math.round(y + (n(i, y, 16) - 0.5) * size * 0.7),
        size: size * (0.7 + n(i, y, 17) * 0.7),
        tones: grows ? (deep < 0.3 ? FAR : GROWTH)[clamp(light(), 0, 2)] : null,
      }
    }
}

/* Paint a buttress into a layer of tones: bare fluted rock first, then crowns wherever growth takes hold, high to low so each
   overlaps the one behind it. `lit` is -1 when the sun is to its left; `wild` is how overgrown it is; rock that `front` will cover is skipped.
   On a `fine` grid rows share a tone with the one above, which saves half the sums: rock changes slowly on the way down. */
export function paintRock(t, W, H, n, rock, lit, U, wild = 1, bare = null, front = []) {
  const { x0, base, w, h, top, id, deep, form, fine = 1 } = rock,
    { half, fold } = FORMS[form],
    size = 0.45 + deep * 0.45 // blocks look smaller further away
  for (let i = 0; i < top.length; i++) {
    const X = x0 + i
    if (X < 0 || X >= W) continue
    const u = across(rock, i),
      end = front.reduce((y, b) => Math.min(y, b.top[X - b.x0] ?? y), base),
      dim = shadowLine(front, X, lit, U),
      start = Math.max(0, Math.ceil(top[i]))
    for (let y = start; y <= end && y < H; y++) {
      if (y > start && y % fine) {
        t[y * W + X] = t[(y - 1) * W + X]
        continue
      }
      const d = clamp((y - top[i]) / h, 0, 1),
        v = y / U,
        c = ((u / half(d)) * w) / 2 / U // c runs with the rock, closing in toward the top
      const turn = u * lit + (n(c * 0.035 + id, v * 0.02, 6) - 0.5) * 0.7,
        shade = ease(0.28, -0.42, turn),
        slab = n(Math.floor(c * 0.1 + n(v * 0.02, id, 11) * 0.8) * 7.3 + id, Math.floor(v * 0.018 + id), 13) - 0.5
      const pool =
        0.42 * Math.exp(-d / 0.09) * (0.35 + shade) +
        0.3 * ease(0.8, 1, d) * (0.3 + shade) +
        0.22 * ease(0.72, 1, Math.abs(u)) * (0.25 + shade) // ink gathers under the trees, in the clefts and at the water
      const rim = deep > 0.9 && y - top[i] < (1 + n(c * 0.2, id, 53) * 2) * U ? 0.16 * (1 - shade) : 0 // the top edge catches the sky
      const edge = deep > 0.15 && deep < 0.9 && y - top[i] < (0.8 + n(c * 0.2, id, 53)) * U ? 0.2 : 0, // a brushed line along far skylines
        gap = deep < 0.9 && end < base ? 0.26 * Math.exp((y - end) / (9 * U)) : 0 // air between a far block and the one in front of it
      const [face, joint, glance] = deep > 0.15 && deep < 1 ? blocks(n, c / size, v / size, id, lit) : [0, 0, 0]
      const [side, crease] = fold ? folds(n, u / half(d), d, id, w * half(d), U, lit, deep > 0.9) : [0, 0]
      const wash =
          0.13 +
          shade * 0.48 +
          pool +
          slab * (0.16 + deep * 0.08) -
          face * 0.75 * (1 - shade * 0.4) -
          glance * 0.2 +
          joint * (0.5 + shade * 0.15) -
          relief(n, c, v, id, lit) * (0.44 + deep * 0.24) * (1 - shade * 0.5) -
          rim +
          edge -
          gap -
          side * fold * (0.1 + deep * 0.12) +
          (y > dim + (n(c * 0.3, v * 0.1 + id, 54) - 0.5) * 7 * U ? 0.22 + deep * 0.1 : 0),
        dry = (n(c * 0.3 + id, v * 0.085, 14) - 0.5) * 0.42 + (n(c * 0.8 + id, v * 0.3, 15) - 0.5) * 0.3 // the brush runs dry along its stroke, so each tone ends raggedly
      t[y * W + X] = Math.round(
        clamp(
          wash +
            crease * fold * (0.3 + deep * 0.6) * (deep > 0.9 ? 0.7 : 1) + // near rock keeps broad faces rather than many creases
            dry * (0.25 + 3 * wash * (1 - wash)) * (0.35 + deep * 0.5) * (0.8 - deep * 0.25) +
            (1 - deep) * 0.05,
          0,
          1,
        ) * 15,
      )
    }
  }
  if (deep > 0.15) inkLines(t, W, H, n, rock, lit, U)
  for (const { x, y, size, tones } of bushes(n, rock, lit, U, wild, bare)) if (tones) crown(t, W, H, n, x, y, size, lit, tones, base)
  for (let i = 0; i < top.length; i++) {
    const X = x0 + i
    if (X < 0 || X >= W) continue
    const end = front.reduce((y, b) => Math.min(y, b.top[X - b.x0] ?? y), base)
    underLeaves(t, W, X, Math.max(0, Math.ceil(top[i])), Math.min(end, H - 1), (4 + deep * 5) * U)
  }
}

/* A massif: a tall narrow block with lower ones crowded round it, stepping down to either side. A few far hills are peaks or
   domes instead, for variety. Returns its buttresses, back to front. */
export function massif(n, r, x, base, w, h, deep, U) {
  const power = 3.4 + r() * 2.2, // never below about 3, or a pillar narrows to a triangle
    kind = deep < 0.3 ? r() : 1,
    form = kind < 0.2 ? 'peak' : kind < 0.35 ? 'dome' : 'block',
    slim = form === 'block' ? 0.62 : form === 'peak' ? 1.5 : 1, // a peak needs a broad foot, or a tall one reads as a spike
    all = [{ x, base, w: w * slim * (0.66 + r() * 0.16), h, power, deep, form }],
    many = deep < 0.15 ? 1 : 2 + ((r() * 2) | 0) + (deep > 0.4 ? 2 : 0)
  let side = r() < 0.5 ? -1 : 1
  for (let i = 0; i < many; i++) {
    const f = (i + 1) / (many + 1)
    all.push({
      x: x + side * w * (0.16 + f * 0.34),
      base,
      w: w * slim * (0.56 - f * 0.18 + r() * 0.14),
      h: h * (0.9 - f * 0.58 + r() * 0.18),
      power: Math.max(3, power * (0.7 + r() * 0.4)),
      deep,
      form,
    })
    side = -side
  }
  return all.sort((a, b) => b.h - a.h).map((b) => buttress(n, r, b, U))
}

/* Take away bits of tree that hang in the air: every patch of leaf and bark joined to fewer than `least` pixels goes back to
   what was `under` it. With no `least`, only the largest patch stays, which is the tree itself. With nothing `under`, it
   takes away loose bits of anything, shrubs included. */
export function unhang(t, under, W, H, least = Infinity) {
  const wood = under ? (o) => t[o] >= LEAF && t[o] < SCRUB && t[o] !== under[o] : (o) => t[o] !== CLEAR,
    name = new Int32Array(W * H),
    same = [0],
    size = [0],
    first = (a) => {
      while (same[a] !== a) a = same[a] = same[same[a]]
      return a
    }
  for (let y = 0, o = 0; y < H; y++)
    for (let x = 0; x < W; x++, o++) {
      // name each patch; where two names meet, they become one
      if (!wood(o)) continue
      let a = x ? name[o - 1] : 0
      for (let i = -1; y && i <= 1; i++) {
        const b = x + i >= 0 && x + i < W ? name[o - W + i] : 0
        if (b && b !== a) {
          if (a) {
            const p = first(a),
              q = first(b)
            if (p !== q) {
              same[q] = p
              size[p] += size[q]
            }
          } else a = b
        }
      }
      if (!a) {
        a = same.length
        same.push(a)
        size.push(0)
      }
      name[o] = a
      size[first(a)]++
    }
  const most = Math.min(
    least,
    size.reduce((m, v, i) => (same[i] === i ? Math.max(m, v) : m), 0),
  )
  for (let o = 0; o < t.length; o++) if (name[o] && size[first(name[o])] < most) t[o] = under ? under[o] : CLEAR
}
