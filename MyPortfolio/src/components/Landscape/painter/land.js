/* Karst mountains over still water, all from a seed. A few broad massifs, each a pile of buttresses: pale fluted cliffs facing
   the sun, dark growth spilling over the top and down the shoulders. Every pixel gets a material and a tone; colours come later. */

import { pour, spring } from './falls.js'
import { launch } from './boat.js'
import { CLEAR, LEAF, MIST, SCRUB, RANGES, TONES, clamp, cut, ease, spread } from './materials.js'
import { HABIT_NAMES, pixelled } from './pine.js'
import { bamboo, footing, tuft } from './plants.js'
import { noise, rng } from './random.js'
import { bristle, buttress, massif, needle, paintRock, skirt, unhang } from './rock.js'

/* Lay a patch of tree over a layer, its own point (ax, ay) at (x, y), facing right or, with way -1, left. */
function lay(t, W, H, p, x, y, ax = 0, ay = 0, way = 1) {
  for (let b = 0, o = 0; b < p.h; b++)
    for (let a = 0; a < p.w; a++, o++) {
      if (!p.t[o]) continue
      const X = way > 0 ? x + p.x + a - ax : x - 1 - (p.x + a - ax),
        Y = y + p.y + b - ay
      if (X >= 0 && X < W && Y >= 0 && Y < H) t[Y * W + X] = p.t[o]
    }
}

/* Plant a pine on a range. These are far off, so a few are painted per size and reused, sometimes mirrored. With no layer to
   paint on it only uses up the same random numbers. */
const distant = (t, W, H, r, x, y, s, pool, fine) => {
  const size = Math.max(8, Math.round(s / fine / 6) * 6) * fine,
    key = `${size}/${(r() * 3) | 0}`,
    way = r() < 0.5 ? -1 : 1,
    ax = Math.round(size * 1.5 + 2),
    ay = Math.round(size * 1.5),
    art =
      key in pool
        ? pool[key]
        : (pool[key] = pixelled(r, size * 1.5 + 2, size * 1.5, size, 1, HABIT_NAMES[(r() * 4) | 0], undefined, !t, fine))
  if (t) lay(t, W, H, art, Math.round(x), Math.round(y), ax, ay, way)
}

/* Mist at the feet of a layer: a bank that frays upward, and loose wisps drifting across the rock. 0 clear .. MIST thick. */
function bank(f, W, H, base, [tall, thick], k, U, veils = []) {
  const q = 1 / U,
    reach = tall * H,
    top = veils.length ? 0 : Math.max(0, Math.floor(base - reach * 3.2)),
    rows = Math.min(H, base + 2) - top,
    fray = spread(W, rows, 3, (x, y) => f.fbm(x * 0.011 * q, (y + top) * 0.034 * q, k * 7, 4)),
    out = new Uint8Array(W * H)
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < W; x++) {
      const up = (base - y - top) / reach,
        v = fray[y * W + x],
        a = clamp(1.25 - up + (v - 0.5) * 3.4, 0, 1),
        wisp = clamp((v - 0.57) * 7, 0, 1) * clamp(3.2 - up, 0, 1) * 0.75
      let veil = 0
      for (const p of veils)
        veil = Math.max(
          veil,
          clamp(1.15 - Math.hypot((x - p.x) / p.r, ((y + top - p.y) / p.r) * 1.3) + (v - 0.5) * 1.5, 0, 0.62),
        )
      out[(y + top) * W + x] = Math.round(Math.max(a, wisp, veil) * thick * MIST)
    }
  return out
}

/* Soft painted clouds: two flat tones in long bands, fullest near the sun and thinning upwards. 0 none, 1 light, 2 deep. */
export function clouds(seed, W, H, sun, shore, U, calm) {
  const f = noise(`${seed}/cloud`),
    t = new Uint8Array(W * H),
    q = 1 / U,
    puff = spread(
      W,
      shore,
      3,
      (x, y) => f.fbm(x * 0.0085 * q, y * 0.04 * q, 0, 3) * 0.86 + f.fbm(x * 0.03 * q, y * 0.34 * q, 9, 3) * 0.32,
    )
  for (let y = 0; y < shore; y++) {
    const up = (shore - y) / shore,
      band = Math.exp(-(((up - 0.13) / 0.1) ** 2)) * 0.16 + Math.exp(-(((up - 0.5) / 0.12) ** 2)) * 0.09
    for (let x = 0; x < W; x++) {
      const near = Math.exp(-(((x - sun.x) / (W * 0.3)) ** 2)) * 0.06,
        v =
          puff[y * W + x] -
          0.035 +
          band +
          near -
          0.22 * Math.exp(-(((x - sun.x) / sun.r / 1.5) ** 2) - ((y - sun.y) / sun.r / (y > sun.y ? 2.6 : 1.2)) ** 2) -
          Math.max(0, 0.14 - y / H) * 1.5 -
          (calm ? 0.3 * clamp((0.46 - x / W) * 8, 0, 1) * clamp((0.42 - y / H) * 8, 0, 1) : 0) -
          0.3 * ease(3.6, 1.6, Math.abs(x - sun.x) / sun.r) * ease(0.3, 1.2, (y - sun.y) / sun.r)
      if (v > 0.7) t[y * W + x] = v > 0.755 ? 2 : 1
    }
  }
  const edge = Math.max(1, Math.round(U))
  for (let y = edge; y < shore - edge; y++)
    for (let x = edge; x < W - edge; x++)
      if (
        t[y * W + x] &&
        !t[(y + Math.sign(sun.y - y) * edge) * W + x] &&
        Math.hypot(x - sun.x, (y - sun.y) * 1.6) < sun.r * 3.2 &&
        f.n(x * 0.05 * q, y * 0.2 * q, 4) > 0.42
      )
        t[y * W + x] = 3 // 3: the rim facing the sun
  return t
}

/* The row where a range meets the water. Land and reflection must share it, or a line of bare water shows between them. */
const waterline = (shore, drop, U) => Math.round(shore + drop * U)

/* What grows on a front rock. The big one on the right of the opening view (-1) always has a pine; on the others it is a pine
   or bamboo, and now and then only grass. */
function crop(seed, name) {
  const v = rng(`${seed}/grows`, name)()
  return name === -1 || v < 0.45 ? 'pine' : v < 0.86 ? 'bamboo' : 'grass'
}

/* The tools for painting land into layers P pixels wide, for a view of W x H. Given no layer, they paint nothing but still
   use up the same random numbers, so several workers can each paint one part of the same view. On a `fine` grid every length
   here is that many times longer. On a `calm` (wide) view the picture fades into the page down its right side. */
function studio(seed, r, n, P, W, H, shore, fine = 1, calm = false) {
  ;[P, W, H] = [P, W, H].map((v) => v * fine)
  const U = H / 300
  const wet = new Set() // layers with a waterfall: one is enough

  /* One massif on range k, centred on x; w and h are parts of the view. Returns its buttresses.
     `odds` is the chance of a waterfall, if it is near enough for one. */
  const place = (t, k, x, w, h, lit, odds = 0.8) => {
    const { deep, drop } = RANGES[k],
      tall = H * h,
      base = (waterline(shore, drop, U / fine) + 1) * fine - 1, // the last row of the painted pixel at the water
      parts = massif(n, r, x * fine, base, Math.max(W * w, tall * 0.75), tall, deep, U),
      fall = t && k === 3 && !wet.has(t) && spring(seed, parts, U, lit, odds)
    if (fall) wet.add(t)
    parts.forEach((p, i) => {
      const wild = 0.8 + r() * 0.5
      if (!t) return
      paintRock(t, P, H, n, { ...p, fine }, lit, U, wild, null, parts.slice(i + 1))
      if (fall?.part === i) pour(t, P, n, p, fall.i, U)
    })
    return parts
  }
  /* Trees along the tops of a range, wherever `fits(x, y)` allows. */
  const perch = (t, k, parts, fits) => {
    const under = t?.slice(),
      pool = {},
      feet = []
    for (const b of parts)
      for (let i = 0; i < 1 + r() * 2; i++) {
        const at = (b.top.length * (0.25 + r() * 0.5)) | 0
        if (!fits((b.x0 + at) / fine, b.top[at] / fine)) continue
        const foot = [b.x0 + at, b.top[at] + 5 * U, (13 + r() * 10) * U * (0.5 + RANGES[k].deep * 0.6)]
        distant(t, P, H, r, ...foot, pool, fine)
        feet.push(foot)
      }
    if (t) {
      unhang(t, under, P, H, 24 * U * fine)
      needle(t, P, H, n, 1.5 * U * Math.max(0.75, RANGES[k].deep), 1)
      for (const foot of feet) skirt(t, P, H, n, ...foot, (1.1 + RANGES[k].deep * 1.6) * U, 1)
    }
  }
  /* The shadow the pine throws on the rock below it: the tree's own shape, squashed and leaning away from the sun. */
  const shadow = (t, under, y, way) => {
    const tree = t.map((v, o) => (v !== under[o] && v !== CLEAR ? 1 : 0))
    for (let j = Math.max(0, Math.round(y)); j < H; j++)
      for (let i = 0; i < P; i++) {
        const o = j * P + i,
          down = j - y,
          from = Math.round(y - down * 2.4) * P + Math.round(i + way * down * 0.7)
        if (t[o] < 16 && from >= 0 && tree[from]) t[o] += Math.round(4 * clamp(1.15 - t[o] / 11, 0, 1)) // rock already in shade barely changes, so its detail survives
      }
  }
  /* What the rock painted on a layer is like at (X, Y), for the pine's roots to feel their way over: `dark` from 0 (pale) to 1
     (ink), or -1 off the rock; `around`, the mean of the rock a few pixels round it; `crack`, how much darker it is than
     that; `streak`, how much darker a short upright line through it is than lines either side, for a root running down the
     face to follow; `low`, its tone smoothed over five pixels; and `fade`, how far the picture has melted into the page there (0 to 1). */
  const feel = (t, fade) => (X, Y) => {
    const at = (x, y) => {
      const v = t[clamp(Math.round(y), 0, H - 1) * P + clamp(Math.round(x), 0, P - 1)]
      return v < TONES ? v / 15 : -1
    }
    const dark = at(X, Y)
    let sum = 0,
      k = 0
    for (const [i, j] of [[-3, 0], [3, 0], [-6, 1], [6, 1], [0, 3]]) {
      const v = at(X + i * U, Y + j * U)
      if (v >= 0) [sum, k] = [sum + v, k + 1]
    }
    const around = k ? sum / k : dark,
      line = (x) => {
        const v = [-2, 0, 2, 4, 6].map((j) => at(x, Y + j * U)).filter((v) => v >= 0)
        return v.length ? v.reduce((a, b) => a + b, 0) / v.length : -1
      },
      [mid, left, right] = [line(X), line(X - 4 * U), line(X + 4 * U)],
      streak = mid < 0 ? 0 : mid - ((left < 0 ? mid : left) + (right < 0 ? mid : right)) / 2
    let lit = 0,
      m = 0
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        const v = at(X + i, Y + j)
        if (v >= 0) [lit, m] = [lit + v, m + 1]
      }
    const low = m ? lit / m : dark // the rock's tone smoothed over a few pixels, so a valley shows through the pixel noise
    return { dark, around, low, crack: dark >= 0 && k ? dark - around : 0, streak, fade: fade(X) }
  }
  /* Make the rock answer the pine's roots, which lie on it in layer pixels. Where a root runs down the face it lies sunk in its
     valley: now and then the rock's edge laps over the root's rim on either side, the lip on the sun's side catches a pixel of
     light, and a soft shadow, three pixels wide, falls on its downhill side away from the sun. Only bare rock is shaded. A root
     base (see `plant` in pine.js) is laid on last, with its contact shadow and the small pockets where its tips go in. */
  const grip = (t, under, feet, lit) => {
    const dim = new Uint8Array(P * H),
      bare = (o) => under[o] < TONES && t[o] < TONES,
      put = (X, Y, f) => {
        const [x, y] = [Math.round(X), Math.round(Y)]
        if (x >= 0 && x < P && y >= 0 && y < H) f(y * P + x)
      }
    for (const p of feet)
      for (let j = p.length >> 3; j + 1 < p.length; j++) {
        const a = p[j],
          b = p[j + 1],
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          steps = Math.ceil(l) + 1,
          [nx, ny] = [-(b.y - a.y) / l, (b.x - a.x) / l],
          down = ny - nx * lit > 0 ? 1 : -1 // the side facing downhill and away from the sun
        for (let k = 0; k < steps; k++) {
          const x = a.x + ((b.x - a.x) * k) / steps,
            y = a.y + ((b.y - a.y) * k) / steps,
            half = Math.max(a.w, 1) / 2
          ;[3, 2, 1].forEach((d, i) => put(x + nx * down * (half + i + 1), y + ny * down * (half + i + 1), (o) => (dim[o] = Math.max(dim[o], d))))
          if (!b.sink) continue
          for (const u of [-1, 1]) {
            if (n(x * 0.12, y * 0.12, 63) > 0.5) put(x + nx * u * (half - 0.5), y + ny * u * (half - 0.5), (o) => under[o] < TONES && (t[o] = under[o])) // in stretches, the rock laps over the rim
            if (u === -down) put(x + nx * u * (half + 1), y + ny * u * (half + 1), (o) => bare(o) && (t[o] = Math.max(0, t[o] - 2))) // the lit lip of the valley
          }
        }
      }
    for (const p of feet) for (const [X, Y, v] of p.paint ?? []) put(X, Y, (o) => (t[o] = v)) // a root base, painted after the tree's tidying
    for (const p of feet) for (const [X, Y, d] of p.shade ?? []) put(X, Y, (o) => (dim[o] = Math.max(dim[o], d))) // under a root base, its contact shadow
    // and round it a wider, softer shadow on the rock, so the base sits in it rather than on it: a step of the rock's own
    // darker below and beside its roots, out to five pixels, and two where it lies between two roots, under the crotch;
    // never above a root, and only on bare rock
    const wood = new Set()
    for (const p of feet) for (const [X, Y] of p.paint ?? []) wood.add(Math.round(Y) * P + Math.round(X))
    if (wood.size) {
      const near = new Map()
      for (const o of wood) {
        const [X, Y] = [o % P, Math.floor(o / P)]
        for (let dy = -1; dy <= 5; dy++)
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, Math.max(dy, 0) * 1.2)
            if (d > 5.5) continue
            put(X + dx, Y + dy, (q) => !wood.has(q) && near.set(q, Math.min(near.get(q) ?? 9, d)))
          }
      }
      const has = (X, Y) => wood.has(Y * P + X)
      for (const [o, d] of near) {
        const [X, Y] = [o % P, Math.floor(o / P)]
        let [l, r] = [false, false]
        for (let k = 1; k <= 6 && !(l && r); k++) [l, r] = [l || has(X - k, Y) || has(X - k, Y - 1), r || has(X + k, Y) || has(X + k, Y - 1)]
        // in whole steps of the six tones rock is tidied to, as smaller ones round away: a step near the roots, two under
        // the crotch, the step thinning out raggedly by five pixels
        if (d <= 2 || n(X * 0.6, Y * 0.6, 74) > (d - 2) / 3.5) dim[o] = Math.max(dim[o], l && r ? 6 : 3)
      }
      // out along its roots, in stretches, the rock's lip laps over a root's lowest pixel, as if it dips into a crack
      const xs = [...wood].map((o) => o % P),
        cx = xs.reduce((s, v) => s + v, 0) / xs.length,
        reach = Math.max(...xs.map((v) => Math.abs(v - cx))) || 1
      for (const o of wood) {
        const [X, Y] = [o % P, Math.floor(o / P)],
          below = o + P
        if (Y + 1 >= H || wood.has(below) || !(under[below] < TONES) || t[below] >= TONES) continue
        if (Math.abs(X - cx) / reach < 0.45 || n(X * 0.15, Y * 0.15, 64) < 0.6 || !(under[o] < TONES)) continue
        t[o] = Math.min(15, under[o] + 1)
      }
    }
    // the roots' own cast shadow on the rock, falling down and away from the sun two to six pixels and fading as it goes:
    // two of the rock's steps close in, one further out
    const glow = new Uint8Array(P * H)
    for (const o of wood) {
      const [X, Y] = [o % P, Math.floor(o / P)]
      for (let d = 1; d <= 6; d++) put(X + lit * d * 0.8, Y + d * 0.6, (q) => !wood.has(q) && (dim[q] = Math.max(dim[q], d <= 3 ? 2 : 1)))
      // a rock lip on the sun's side of a root, just above or beside it, catches a step of light
      put(X - lit, Y - 1, (q) => !wood.has(q) && wood.has(q + P) && (glow[q] = 1))
    }
    // dark rock has no darker step left for the roots' shadow, so there the rock just outside the shadow's edge, one to
    // eight pixels out, comes up a step (two at most) instead, and the shadow reads against it: in patches that keep to
    // the rock's own facets, more on facets that face the sun, fading out raggedly; only in the rock's darkest three
    // tones, never a ring round the tree
    if (wood.size) {
      const xs = [...wood].map((o) => o % P),
        ys = [...wood].map((o) => Math.floor(o / P)),
        [x0, x1, y0, y1] = [Math.max(2, Math.min(...xs) - 20), Math.min(P - 3, Math.max(...xs) + 20), Math.max(1, Math.min(...ys) - 8), Math.min(H - 2, Math.max(...ys) + 20)],
        out = new Map() // how far each pixel lies outside the shadow, out to eight
      let ring = []
      for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) if (dim[Y * P + X] || wood.has(Y * P + X)) ring.push(Y * P + X)
      const seen = new Set(ring)
      for (let e = 1; e <= 8; e++) {
        const next = []
        for (const o of ring)
          for (const q of [o - 1, o + 1, o - P, o + P])
            if (!seen.has(q) && q % P >= x0 && q % P <= x1 && q >= y0 * P && q <= y1 * P + P) [seen.add(q), next.push(q), out.set(q, e)]
        ring = next
      }
      for (const [o, e] of out) {
        if (!bare(o) || t[o] < 9) continue // the darkest three of the six tones rock is tidied to
        const [X, Y] = [o % P, Math.floor(o / P)],
          sunny = under[o - lit - P] <= under[o] && under[o - 2 * lit] <= under[o], // its facet runs on lighter towards the sun
          same = [o - 1, o + 1, o - P, o + P].filter((q) => under[q] === under[o]).length, // inside a facet, not on its edge
          fall = 1 - (e - 1) / 7 + (n(X * 1.7, Y * 1.7, 69) - 0.5) * 0.7, // ragged fade outwards
          score = n(X * 0.16, Y * 0.28, 66) * 0.5 + (sunny ? 0.3 : 0) + (same >= 3 ? 0.1 : 0) + fall * 0.35
        if (score > 0.5) t[o] = Math.max(0, t[o] - (score > 0.8 && e < 4 ? 6 : 3)) // whole steps, which the tidying keeps
      }
    }
    for (let o = 0; o < dim.length; o++) if (dim[o] && bare(o)) t[o] = Math.min(15, t[o] + dim[o])
      else if (glow[o] && bare(o) && n((o % P) * 0.2, Math.floor(o / P) * 0.2, 65) > 0.45) t[o] = Math.max(0, t[o] - 1)
    for (const p of feet) for (const s of p.soil ?? []) pocket(t, s, lit)
    if (wood.size) moss(t, under, wood, lit)
  }
  /* Moss where the roots meet the rock: at most two clumps, each a rounded mound six to ten pixels wide and three to five
     tall, sitting in the crotch between two roots or draped over a root's top where it meets the rock. Dark along its
     underside, a mid body, lit along its top edge and brightest on the sun's side, its outline a little broken. In the
     pine pads' greens, which the layer's tidying leaves alone. */
  const moss = (t, under, wood, lit) => {
    const rock = (o) => under[o] < TONES && t[o] < TONES && !wood.has(o),
      spots = []
    for (const o of wood) {
      const [X, Y] = [o % P, Math.floor(o / P)]
      // in a crotch: rock with a root either side of it, close in
      if (rock(o + P) && [2, 3, 4, 5].some((k) => wood.has(o + P + k)) && [2, 3, 4, 5].some((k) => wood.has(o + P - k)))
        spots.push({ X, Y: Y + 1, score: n(X * 0.5, Y * 0.5, 67) + 0.3 })
      // over a root's top where rock rises just behind it
      else if (rock(o - P) && rock(o - 2 * P)) spots.push({ X, Y, score: n(X * 0.5, Y * 0.5, 67) })
    }
    spots.sort((a, b) => b.score - a.score)
    const kept = []
    for (const s of spots) {
      if (kept.length >= 2) break
      if (!kept.some((k) => Math.hypot(k.X - s.X, k.Y - s.Y) < 16)) kept.push(s)
    }
    for (const { X, Y } of kept) {
      const w = 6 + Math.floor(n(X * 0.9, Y * 0.9, 75) * 4.99),
        h = 4 + Math.floor(n(X * 0.7, Y * 1.1, 76) * 1.99)
      for (let i = 0; i < w; i++) {
        const u = ((i + 0.5) / w) * 2 - 1, // -1..1 across it
          tall = Math.max(1, Math.round(h * Math.sqrt(Math.sqrt(1 - u * u)) + (n((X + i) * 1.3, Y, 77) - 0.5) * 1.4)), // a little broken
          x = X - (w >> 1) + i,
          sunny = u * lit < 0 // its side towards the sun
        for (let k = 0; k < tall; k++) {
          const o = (Y - k) * P + x
          if (o < 0 || o >= t.length) continue
          t[o] = SCRUB + (k === tall - 1 ? (sunny ? 14 : 12) : k === 0 ? 4 : sunny ? 9 : 8)
        }
      }
    }
  }
  /* A pocket of soil where a root goes into the rock or comes out of it: a small, flattened, ragged patch of dark earth with
     pale grit in it, and clumps of moss on its upper side, lit towards the sun. Painted over the root's end, so the root seems
     to go in under it. Only where there is rock or tree already, never in the air. */
  const pocket = (t, { x, y, w }, lit) => {
    const rx = clamp(w * 0.55, 2.5, 7 * U),
      ry = rx * 0.6
    for (let Y = Math.floor(y - ry * 1.4); Y <= y + ry * 1.4; Y++)
      for (let X = Math.floor(x - rx * 1.4); X <= x + rx * 1.4; X++) {
        if (X < 0 || X >= P || Y < 0 || Y >= H) continue
        const o = Y * P + X,
          u = (X - x) / rx,
          v = (Y - y) / ry
        if (t[o] === CLEAR || u * u + v * v + (n(X * 0.3, Y * 0.3, 81) - 0.5) * 1.4 > 1) continue
        const moss = n(X * 0.35, Y * 0.35, 82) - v * 0.3 > 0.52
        t[o] = moss
          ? LEAF + clamp(Math.round(7 + u * lit * 3 - v * 2 + (n(X * 0.9, Y * 0.9, 83) - 0.5) * 5), 2, 12)
          : n(X * 0.8, Y * 0.8, 84) > 0.66 ? 9 : 13 + (n(X * 0.5, Y * 0.5, 85) > 0.5 ? 1 : 0) // earth, with a little grit
      }
  }
  /* Boulders in front, bearing a pine, bamboo or grass where the rock is high and level. Returns the patch of mist behind it. */
  const front = (t, x, w, h, size, way, name, [lo, hi], low = false) => {
    const base = waterline(shore, RANGES[4].drop, U),
      rocks = [],
      grows = crop(seed, name)
    if (grows === 'bamboo') x += way * W * 0.035 // it stands wider than a pine, so it comes in from the edge
    for (let i = 0; i < 5; i++) {
      const u = ((i + 0.2 + r() * 0.6) / 5) * 2 - 1
      rocks.push(
        buttress(
          n,
          r,
          {
            x: x + u * W * w * 0.5,
            base,
            w: W * w * (0.34 + r() * 0.3),
            h: H * h * (1 - u * u * 0.55) * (0.7 + r() * 0.4),
            power: 3.4 + r() * 1.6,
            deep: 0.5,
          },
          U,
        ),
      )
    }
    const ground = (px) =>
      rocks.reduce((y, b) => {
        const i = Math.round(px - b.x0)
        return i >= 0 && i < b.top.length ? Math.min(y, b.top[i]) : y
      }, base)
    let best = x,
      score = 1e9
    for (let d = -0.28; d <= 0.28; d += 0.02) {
      const px = x + W * d * w,
        v = ground(px) + 1.3 * Math.abs(ground(px - 6 * U) - ground(px + 6 * U)) + Math.abs(d) * 20 * U
      if (v < score && px > lo + size * 0.3 && px < hi - size * 0.3) {
        score = v
        best = px
      }
    }
    if (low) size = Math.min(size, (ground(best) - H * 0.4) / 1.25) // the left tree stays below the buttons
    rocks.push(buttress(n, r, { x: best, base, w: size * 0.86, h: base - ground(best), power: 4, deep: 0.5 }, U)) // a ledge wide enough for the roots to grip
    const kind = HABIT_NAMES[(r() * 4) | 0],
      mist = { x: best + way * size * 0.2, y: ground(best) - size * 0.62, r: size * 0.75 }
    if (!t) return mist
    rocks
      .sort((a, b) => b.h - a.h)
      .forEach((b) => paintRock(t, P, H, n, { ...b, deep: 1 }, way, U, 0.55, { x: best, r: size * 0.3 })) // rock is kept bare where the roots will crawl
    if (grows !== 'pine') {
      const own = rng(`${seed}/plants`, name),
        foot = footing(t, P, H, 5 * U)
      for (let i = 0; i < 14; i++) {
        const at = x + (own() - 0.5) * W * w * 1.1
        if (ground(at) < base - 5 * U) tuft(t, P, H, own, at, ground(at) + 2, (7 + own() ** 2 * 12) * U, foot)
      }
      if (grows === 'grass') return { x, y: base - H * 0.1, r: H * 0.2 }
      bamboo(t, P, H, own, best, ground, Math.min(size * (low ? 0.9 : 1.05), W * 0.42), way, U, foot) // on a phone it leaves the sun in sight
      return { x: best, y: ground(best) - size * 0.4, r: size * 0.95 }
    }
    const under = t.slice(),
      fade = (X) => (calm ? clamp(((X - lo) / W - 0.91) / 0.09, 0, 1) : 0), // the page's fade down the right of a wide view
      tree = pixelled(rng(`${seed}/pine`, name), best, ground(best) + U, size, way, kind, ground, false, 1, undefined, feel(under, fade))
    lay(t, P, H, tree, 0, 0)
    unhang(t, under, P, H)
    bristle(t, under, P, H, n, 2.3 * U, -way)
    unhang(t, null, P, H, 60 * U)
    shadow(t, under, ground(best), way)
    grip(t, under, tree.feet, way)
    return mist
  }
  return { U, place, perch, front }
}

/* A soft round patch of mist, as a small map of thickness. */
function veil({ x, y, r }, f) {
  const w = Math.ceil(r * 2.6),
    x0 = Math.round(x - w / 2),
    y0 = Math.round(y - w / 2),
    m = new Uint8Array(w * w)
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++)
      m[j * w + i] = Math.round(
        clamp(
          1.15 -
            Math.hypot(i - w / 2, (j - w / 2) * 1.3) / r +
            (f.fbm((x0 + i) * 0.02, (y0 + j) * 0.06, 21, 3) - 0.5) * 1.5,
          0,
          0.62,
        ) *
          0.6 *
          clamp(Math.min(i, w - 1 - i, j, w - 1 - j) / (w * 0.18), 0, 1) * // thins to nothing before the edge of its square
          MIST,
      )
  return { x: x0, y: y0, w, h: w, m }
}

/* Plan the opening view: the waterline, the sun, and where the great massif (the host) stands against the gap with the sun
   in it. This takes no time, so the sky can be painted before any land exists. */
export function compose(seed, W, H, calm) {
  const r = rng(seed, 'karst'),
    shore = Math.round(H * (0.62 + r() * 0.03)),
    host = calm ? 0.8 + r() * 0.1 : r() < 0.5 ? 0.14 + r() * 0.1 : 0.78 + r() * 0.1,
    gap = calm ? 0.5 + r() * 0.12 : host > 0.5 ? 0.36 + r() * 0.16 : 0.56 + r() * 0.16
  return { r, shore, host, gap, sun: { x: W * gap, y: shore - H * (0.17 + r() * 0.14), r: H * (0.07 + r() * 0.025) } }
}

/* Paint the land and the boat of the opening view. Sizes fall quickly from host to guests, so no two masses compete. Layers
   are painted M pixels wider on each side, so nothing is cut off when the view slides. `job` lists the parts to paint: ranges
   0 to 3, the 'right' and 'left' front rocks, and the 'boat'. JOBS shares them out so that each worker takes about as long. */
export const JOBS = [[2], [3], ['right'], [0, 1, 'left', 'boat']]

export function landscape(seed, W, H, calm, job = JOBS.flat()) {
  const { r, shore, host, gap } = compose(seed, W, H, calm),
    M = Math.round(W * 0.2),
    P = W + M * 2,
    f = noise(`${seed}/karst`),
    n = f.n,
    fine = (part) => RANGES[part]?.fine ?? 1,
    paper = (part) => (job.includes(part) ? new Uint8Array(P * H * fine(part) ** 2).fill(CLEAR) : null),
    tones = [0, 1, 2, 3, 'right', 'left'].map(paper),
    ranges = [0, 1, 2, 3].map((k) => studio(seed, r, n, P, W, H, shore, fine(k))),
    { U, front } = studio(seed, r, n, P, W, H, shore, 1, calm),
    room = (x) => (calm ? ease(0.36, 0.62, x) : 1)
  const set = (k, x, w, h) => ranges[k].place(tones[k], k, M + W * x, w, h, gap < x ? -1 : 1),
    mids = [],
    tall = []
  for (let x = -0.02; x < 1.04; x += 0.07 + r() * 0.09) set(0, x, 0.08 + r() * 0.09, 0.07 + r() * 0.1 + 0.05 * room(x))
  for (let x = r() * 0.1; x < 1.05; x += 0.15 + r() * 0.12)
    if (Math.abs(x - gap) > 0.07) set(1, x, 0.09 + r() * 0.07, 0.12 + r() * 0.07 + (0.04 + r() * 0.1) * room(x))
  for (const x of [gap + 0.13 + r() * 0.06, host + (host > 0.5 ? 0.12 : -0.1) + r() * 0.04, gap - 0.2 - r() * 0.08])
    mids.push(...set(2, x, 0.12 + r() * 0.06, 0.15 + r() * 0.05 + (0.1 + r() * 0.1) * room(x)))
  tall.push(...set(3, host, 0.24 + r() * 0.07, calm ? 0.4 + r() * 0.07 : 0.44 + r() * 0.1))
  tall.push(
    ...set(
      3,
      host > 0.5 ? r() * 0.07 : 0.95 + r() * 0.06,
      0.17 + r() * 0.07,
      calm ? 0.19 + r() * 0.05 : 0.26 + r() * 0.1,
    ),
  )
  ;[mids, tall].forEach((parts, i) =>
    ranges[i + 2].perch(tones[i + 2], i + 2, parts, (x, y) => y > H * (!calm ? 0.08 : x < M + W * 0.25 ? 0.5 : 0.2)),
  )
  const sides = r(),
    veils = {},
    edges = [M, M + W]
  if (calm || sides < 0.8)
    veils[4] = front(
      tones[4],
      M + W * (0.93 + r() * 0.04),
      0.2 + r() * 0.08,
      0.13 + r() * 0.05,
      (92 + r() * 22) * U,
      -1,
      -1,
      edges,
    )
  if (sides > 0.35)
    veils[5] = front(
      tones[5],
      M + W * (0.04 + r() * 0.04),
      0.15 + r() * 0.07,
      0.11 + r() * 0.04,
      (60 + r() * 12) * U,
      1,
      1,
      edges,
      calm,
    )
  const pieces = tones.flatMap((t, i) =>
    t && (i < 4 || veils[i])
      ? [
          {
            k: Math.min(i, 4),
            ...cut(t, P * fine(i), H * fine(i), -M, true, fine(i)),
            veils: veils[i] ? [veil({ ...veils[i], x: veils[i].x - M }, f)] : [],
          },
        ]
      : [],
  )
  /* The boat: nearest of all, a little left of the sun, with open water ahead of it. */
  const water = (shore + (48 + r() * 5) * U) | 0,
    size = Math.max(17, (11 + ((water - shore) / U) * 0.13) * U),
    at = W * (gap - (calm ? 0.1 : 0.16) - r() * 0.06)
  const bases = RANGES.map((q, k) => (k === 5 ? water : waterline(shore, q.drop, U)))
  return {
    pieces,
    bases,
    ...(job.includes('boat') && {
      boats: launch(n, W, H, at, water, size),
      mists: RANGES.map((q, k) => (q.mist ? bank(f, W, H, bases[k], q.mist, k, U) : null)),
    }),
  }
}

/* Paint piece i of range k for the land still ahead: its middle is at x = 0, and whoever asked decides where it goes. */
export function ahead(seed, k, i, W, H, shore) {
  const r = rng(`${seed}/ahead${k}`, i),
    f = noise(`${seed}/karst`),
    U = H / 300,
    w = [0.08, 0.09, 0.12, 0.18, 0.17][k] + r() * [0.09, 0.07, 0.06, 0.12, 0.1][k],
    h = [0.08, 0.14, 0.17, 0.22, 0.11][k] + r() * [0.12, 0.15, 0.2, 0.22, 0.07][k],
    size = (66 + r() * 44) * U,
    { fine } = RANGES[k]
  const P = Math.ceil(Math.max(W * w, H * h * 0.75) * 2.4 + (k === 4 ? size * 2.6 : 70 * U)),
    t = new Uint8Array(P * H * fine ** 2).fill(CLEAR),
    { place, perch, front } = studio(seed, r, f.n, P, W, H, shore, fine),
    veils = []
  if (k === 4) veils.push(front(t, P / 2, w, h, size, r() < 0.7 ? -1 : 1, `ahead${i}`, [0, P]))
  else {
    const parts = place(t, k, P / 2, w, h, -1, 0.35) // fewer waterfalls here, as many more cliffs go by
    if (k > 1) perch(t, k, parts, () => true)
  }
  return { ...cut(t, P * fine, H * fine, -Math.round(P / 2), true, fine), veils: veils.map((v) => veil({ ...v, x: v.x - Math.round(P / 2) }, f)) }
}
