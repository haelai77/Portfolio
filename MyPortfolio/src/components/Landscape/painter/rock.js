/* Karst cliffs, pixel by pixel: fluted rock in ink tones, the bushes that grow on it, and the needles of its pines. */

import { BARK, CLEAR, LEAF, SCRUB, clamp, ease } from './materials.js'
import { rng } from './random.js'

/* Shape a buttress: its skyline, blocky or rounded by `power`, broken by crags and by the crowns of trees along the top. */
export function buttress(n, r, { x, base, w, h, power, deep }, U) {
  const id = r() * 800,
    top = new Float32Array(Math.ceil(w) + 1),
    x0 = Math.round(x - w / 2),
    skew = (r() - 0.5) * 0.5
  for (let i = 0; i < top.length; i++) {
    let u = (i / w) * 2 - 1
    u = u < skew ? (u - skew) / (1 + skew) : (u - skew) / (1 - skew)
    const bell = Math.max(0, 1 - Math.abs(u) ** power) ** 0.72,
      q = i / U
    const step = bell * 4.5 + n(q * 0.02 + id, 8, 6),
      ledge = (Math.floor(step) + ease(0.55, 1, step % 1) - n(q * 0.02 + id, 8, 6)) / 4.5 // shoulders: the side climbs in broken steps
    top[i] =
      base -
      h *
        clamp(
          (bell * 0.45 + ledge * 0.55) *
            (1 + (n(q * 0.028 + id, 1, 1) - 0.5) * 0.42 + (n(q * 0.09 + id, 2, 2) - 0.5) * 0.16),
          0,
          1.15,
        ) -
      (n(q * 0.33 + id, 3, 3) ** 2 + n(q * 0.9, 4, 4) * 0.4) * 4.5 * U * (0.35 + deep * 0.65) * Math.min(1, bell * 3)
  }
  return { x, x0, base, w, h, top, id, deep }
}

/* One round crown of a bush or tree: light on top toward the sun, dark beneath, in four flat `tones` with a scalloped edge. */
function crown(t, W, H, n, x, y, size, lit, tones, floor, flat = 1) {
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
    [0, 0, 1, 2],
    [0, 2, 3, 6],
    [2, 5, 8, 11],
  ],
  FAR = [
    [2, 2, 3, 3],
    [3, 3, 4, 5],
    [5, 5, 6, 7],
  ]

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

/* How wide the rock is at depth d below its top: lines drawn with this close in toward the summit. */
const lean = (d) => 0.42 + 0.58 * d ** 0.75

/* Cracks in the rock. Most run down from the top: each starts thin, swells and fades out, leans with the rock, jogs from side
   to side and may fork. They darken whatever tone is there, so they are faint in the sun and deep in the shade, and the rock
   beside them catches the light. They crowd the shaded side and leave the sunny face nearly bare. */
function inkLines(t, W, H, n, { x0, base, w, h, top, id, deep }, lit, U) {
  const r = rng(Math.round(id * 1000), 'ink'),
    was = new Map(), // the tone of each cracked pixel before it was
    draw = (c, from, long, thick, drift, forks) => {
      const seed = r() * 900,
        steps = Math.max(4, long * h, Math.abs(drift) * w * 0.6) | 0
      let split = forks ? 0.3 + r() * 0.35 : 2,
        crest = null
      for (let k = 0; k < steps; k++) {
        const f = k / steps,
          d = from + f * long
        if (d > 1) return
        const u =
            (c +
              drift * f +
              (n((k * 0.05) / U + seed, 1, 31) - 0.5) * 0.16 +
              (n((k * 0.22) / U + seed, 3, 31) - 0.5) * 0.05) *
            lean(d),
          i = Math.round(((u + 1) / 2) * w)
        if (i < 0 || i >= top.length) return
        if (f > split) {
          split = 2
          draw(
            c + drift * f,
            d,
            long * (1 - f) * (0.6 + r() * 0.5),
            thick * 0.7,
            drift + (r() < 0.5 ? -1 : 1) * (0.2 + r() * 0.25),
            0,
          )
        }
        const wet = n((k * 0.11) / U + seed, 2, 32),
          swell = Math.sin(Math.PI * Math.min(1, f * 0.85 + 0.12)) ** 0.7,
          half = (thick * swell * (0.45 + wet * 0.8)) / 2,
          y = Math.round((crest ??= top[i]) + d * h)
        if (y > base || y >= H || y < 0) continue
        const reach = Math.floor(half),
          lip = deep > 0.4 && wet > 0.4 ? -lit * (reach + 1) : 0
        for (let dx = -reach - 1; dx <= reach + 1; dx++) {
          const X = x0 + i + dx
          if (X < 0 || X >= W || i + dx < 0 || i + dx >= top.length || y < top[i + dx]) continue
          const o = y * W + X
          if (Math.abs(dx) > reach) {
            if (dx === lip && !was.has(o)) t[o] = Math.max(0, t[o] - 2)
            continue
          }
          if (!was.has(o)) was.set(o, t[o])
          const depth = (1.5 + deep * 4.5) * swell * (0.6 + wet * 0.6) * (1 - (Math.abs(dx) / (half + 1)) * 0.5)
          t[o] = Math.min(15, Math.max(t[o], Math.round(was.get(o) + depth)))
        }
      }
    }
  for (let k = 0, many = (w / U) * (0.06 + deep * 0.08); k < many; k++) {
    const c = r() * 2 - 1,
      dark = c * lit < 0.1
    if (!dark && n(c * 3 + id, 5, 33) < 0.52) continue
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

/* Paint a buttress into a layer of tones: bare fluted rock first, then crowns wherever growth takes hold, high to low so each
   overlaps the one behind it. `lit` is -1 when the sun is to its left; `wild` is how overgrown it is; rock that `front` will cover is skipped. */
export function paintRock(t, W, H, n, { x0, base, w, h, top, id, deep }, lit, U, wild = 1, bare = null, front = []) {
  for (let i = 0; i < top.length; i++) {
    const X = x0 + i
    if (X < 0 || X >= W) continue
    const u = (i / w) * 2 - 1,
      end = front.reduce((y, b) => Math.min(y, b.top[X - b.x0] ?? y), base),
      dim = shadowLine(front, X, lit, U)
    for (let y = Math.max(0, Math.ceil(top[i])); y <= end && y < H; y++) {
      const d = clamp((y - top[i]) / h, 0, 1),
        v = y / U,
        c = ((u / lean(d)) * w) / 2 / U // c runs with the rock, closing in toward the top
      const turn = u * lit + (n(c * 0.035 + id, v * 0.02, 6) - 0.5) * 0.7,
        shade = ease(0.28, -0.42, turn),
        slab = n(Math.floor(c * 0.1 + n(v * 0.02, id, 11) * 0.8) * 7.3 + id, Math.floor(v * 0.018 + id), 13) - 0.5
      const pool =
        0.42 * Math.exp(-d / 0.09) * (0.35 + shade) +
        0.3 * ease(0.8, 1, d) * (0.3 + shade) +
        0.22 * ease(0.72, 1, Math.abs(u)) * (0.25 + shade) // ink gathers under the trees, in the clefts and at the water
      const rim = deep > 0.9 && y - top[i] < (1 + n(c * 0.2, id, 53) * 2) * U ? 0.16 * (1 - shade) : 0 // the top edge catches the sky
      const wash =
          0.13 +
          shade * 0.48 +
          pool +
          slab * 0.16 -
          relief(n, c, v, id, lit) * (0.44 + deep * 0.31) * (1 - shade * 0.5) -
          rim +
          (y > dim + (n(c * 0.3, v * 0.1 + id, 54) - 0.5) * 7 * U ? 0.22 + deep * 0.1 : 0),
        dry = (n(c * 0.3 + id, v * 0.085, 14) - 0.5) * 0.42 + (n(c * 0.8 + id, v * 0.3, 15) - 0.5) * 0.3 // the brush runs dry along its stroke, so each tone ends raggedly
      t[y * W + X] = Math.round(
        clamp(
          wash +
            dry * (0.25 + 3 * wash * (1 - wash)) * (0.35 + deep * 0.5) +
            (1 - deep) * 0.05 +
            (deep > 0.9 && base - y < (n((X * 0.13) / U + id, 3, 34) - 0.45) * 7 * U ? 0.4 : 0),
          0,
          1,
        ) * 15,
      ) // a broken dark line where the front rocks meet the water; on a cliff in mist it would read as a bar
    }
  }
  if (deep > 0.15) inkLines(t, W, H, n, { x0, base, w, h, top, id, deep }, lit, U)
  const size = (1.1 + deep * 2.1) * U,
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
          ((0.06 + 0.34 * n(q * 0.06 + id, 7, 5) ** 2) * wild) /
            (1 + Math.max(0, steep - 0.5) * (deep < 0.5 ? 3 : 1.3)) -
          Math.max(0, steep - 1.6) * 0.02,
        patch = n(q * 0.045 + id, v * 0.05, 8) * 0.7 + n(q * 0.15 + id, v * 0.15, 9) * 0.3
      if (d < hang || patch > 0.75 - (sunny ? 0 : 0.1) - (d > 0.93 ? 0.14 : 0))
        crown(
          t,
          W,
          H,
          n,
          x0 + at,
          Math.round(y + (n(i, y, 16) - 0.5) * size * 0.7),
          size * (0.7 + n(i, y, 17) * 0.7),
          lit,
          (deep < 0.3 ? FAR : GROWTH)[
            clamp(
              Math.round(
                (sunny ? 1.6 : 0.5) +
                  (n(q * 0.05, v * 0.05 + id, 18) - 0.5) * 2.4 +
                  relief(n, q, v * 2.5, id + 40, lit) * 3 -
                  (d > 0.5 ? 0.5 : 0),
              ),
              0,
              2,
            )
          ],
          base,
        )
    }
  for (let i = 0; i < top.length; i++) {
    const X = x0 + i
    if (X < 0 || X >= W) continue
    const end = front.reduce((y, b) => Math.min(y, b.top[X - b.x0] ?? y), base)
    underLeaves(t, W, X, Math.max(0, Math.ceil(top[i])), Math.min(end, H - 1), (4 + deep * 5) * U)
  }
}

/* A massif: a main block, then lower shoulders standing in front of it. Returns its buttresses, back to front. */
export function massif(n, r, x, base, w, h, deep, U) {
  const power = 2 + r() * 2.6,
    all = [{ x, base, w: w * (0.66 + r() * 0.16), h, power, deep }],
    many = deep < 0.15 ? 1 : 1 + ((r() * 2) | 0) + (deep > 0.4 ? 1 : 0)
  let side = r() < 0.5 ? -1 : 1
  for (let i = 0; i < many; i++) {
    const f = (i + 1) / (many + 1)
    all.push({
      x: x + side * w * (0.24 + f * 0.22),
      base,
      w: w * (0.5 - f * 0.18 + r() * 0.12),
      h: h * (0.78 - f * 0.42 + r() * 0.16),
      power: power * (0.7 + r() * 0.4),
      deep,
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
