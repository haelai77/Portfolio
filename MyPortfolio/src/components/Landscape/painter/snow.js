/* Snow, laid over any theme. Lying snow is worked out from a piece's materials when it is coloured: it settles on whatever faces
   up and is level enough to hold it, thickest on rock and thinnest on leaves, while steep faces stay bare. Falling snow is drawn
   every frame in three depths, as a few hundred single squares. */

import { BARK, FALL, LEAF, RANGES, SAIL, SCRUB, SPEED, TONES, clamp } from './materials.js'
import { noise, rng } from './random.js'

/* Steps of lying snow: the sunlit top, the body, the cool underside, and the shade tone in its drips. */
export const LIT = 1,
  BODY = 2,
  UNDER = 3,
  SHADE = 4

/* How thick snow lies on each material, in painted pixels for each unit of view height, and how far a run of it must reach. */
const isRock = (v) => v < TONES * 2,
  isLeaf = (v) => v >= LEAF && v < BARK,
  isScrub = (v) => v >= SCRUB && v < SCRUB + TONES,
  depthOf = (v) => (isRock(v) ? 3.4 : isLeaf(v) ? 3 : v >= BARK && v < SAIL ? 1.4 : isScrub(v) ? 1.6 : 0)

/* The sum of f(o) over the square of side 2r + 1 round every pixel: smooth fields that let needles and blades read as the clumps
   they make up. */
function box(w, h, r, f) {
  const rows = new Float32Array(w * h),
    out = new Float32Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0, run = 0; x < w + r; x++) {
      if (x < w) run += f(y * w + x)
      if (x - 2 * r - 1 >= 0) run -= f(y * w + x - 2 * r - 1)
      if (x - r >= 0 && x - r < w) rows[y * w + x - r] = run
    }
  for (let x = 0; x < w; x++)
    for (let y = 0, run = 0; y < h + r; y++) {
      if (y < h) run += rows[y * w + x]
      if (y - 2 * r - 1 >= 0) run -= rows[(y - 2 * r - 1) * w + x]
      if (y - r >= 0 && y - r < h) out[(y - r) * w + x] = run
    }
  return out
}

/* Where snow lies on piece `p` of range `k`: a step from LIT to SHADE for each of its pixels, 0 where it is bare. */
export function settle(s, p, k) {
  const { t, w, h, fine } = p,
    U = s.H / 300,
    deep = RANGES[k].deep,
    { n } = noise(`${s.seed}/snow`),
    out = new Uint8Array(w * h),
    holds = (o) => t[o] !== FALL && (t[o] < SAIL || isScrub(t[o])), // not air or water, nor what the boat is made of
    leafy = (o) => isLeaf(t[o]) || isScrub(t[o]),
    cover = Math.round(3 * U * fine), // snow does not reach a hollow with something this close above it
    R = Math.round(2.5 * U * fine), // how far round a top to look to see how level it is
    tops = new Uint8Array(w * h), // 1 on the outline, 2 on a shelf inside a shape
    r = Math.max(1, Math.round(U * fine * 0.7)),
    area = (2 * r + 1) ** 2,
    filled = box(w, h, r, holds),
    leaves = box(w, h, r, leafy),
    light = box(w, h, r, (o) => (isLeaf(t[o]) ? t[o] - LEAF : isScrub(t[o]) ? t[o] - SCRUB : 0)),
    /* A mass of needles or leaves goes by its smoothed shape, so a ragged edge still holds snow; rock, wood and single blades and
       leaves by their own pixels. */
    mass = (o) => leaves[o] > area * 0.45,
    body = (o) => o >= 0 && (mass(o) ? filled[o] >= area * 0.5 : holds(o)),
    tone = (o) => light[o] / Math.max(1, leaves[o]),
    gap = Math.max(2, r * 2) * w,
    /* The top of a shelf inside a shape: on rock, lit rock just below a much darker band, the shadowed face above a ledge (rock
       is lighter at lower tones); in a mass of leaves, the top of a clump that is lighter than the shaded underside above it. */
    shelf = (o) =>
      isRock(t[o]) ? isRock(t[o - w]) && t[o - w] - t[o] >= 6 : mass(o) && body(o - gap) && tone(o) - tone(o - gap) >= 1.6,
    open = (o) => o < w || !body(o - w),
    depth = (o) => (mass(o) ? 3 : depthOf(t[o])) // a gap between needles holds snow as the needles round it do
  for (let o = 0; o < w * h; o++) {
    if (!body(o) || !depth(o)) continue
    if (!open(o)) {
      if (shelf(o) && !shelf(o - w)) tops[o] = 2
      continue
    }
    let under = false
    for (let a = 2; a <= cover && o - a * w >= 0 && !under; a++) under = body(o - a * w)
    if (!under) tops[o] = 1
  }
  /* How level the ground is round a top: the share of nearby columns that have a top within a few rows of it. */
  const level = (x, y) => {
    let found = 0
    for (let a = x - R; a <= x + R; a++) {
      if (a < 0 || a >= w) continue
      for (let b = Math.max(0, y - (R >> 1)); b <= Math.min(h - 1, y + (R >> 1)); b++)
        if (tops[b * w + a]) {
          found++
          break
        }
    }
    return found / (R * 2 + 1)
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = y * w + x
      if (!tops[o]) continue
      let solid = 0 // how deep the shape is below, so thin twigs and blades keep their own colour under a line of snow
      while (solid < 12 * fine && y + solid < h && body(o + solid * w)) solid++
      const X = p.x + x / fine, // where it lies in the world, so snow matches from piece to piece
        drift = 0.6 + n(X * 0.06, k, 3) * 0.8 + (n(X * 0.7, y * 0.2, 4) - 0.5) * 0.5, // broad drifts, and a lumpy lower edge
        thick = depth(o) * U * fine * drift * clamp((level(x, y) - (leafy(o) && !mass(o) ? 0.3 : 0.35)) * 2.5, 0, 1) * (0.35 + deep * 0.65) * (tops[o] === 2 ? 0.6 : 1),
        rows = Math.min(Math.round(thick), solid >> 1)
      for (let r = 0; r < rows; r++) if (holds(o + r * w) || leafy(o + r * w + 1) || leafy(o + r * w - 1)) out[o + r * w] = Math.max(out[o + r * w], r < fine ? LIT : r >= rows - fine && rows > fine * 2 ? UNDER : BODY)
      if (!holds(o) || !isRock(t[o]) || k < 3 || rows < 2) continue
      const drip = Math.min(solid - rows - 1, Math.round((n(X * 0.9, y * 0.1, 5) - 0.64) * 9 * U)) // now and then it hangs over a lip
      for (let d = 0; d < drip; d++) if (holds(o + (rows + d) * w)) out[o + (rows + d) * w] = d ? SHADE : UNDER
    }
  pads(s, p, k, out, mass, body, tone, n)
  tidy(out, w, h, Math.round(10 * fine * fine))
  shade(out, w, h, fine, s.sun.x < p.x + w / fine / 2 ? 1 : -1)
  return out
}

/* Pads of snow lying on the tiers inside a mass of needles, which shows no tiers of its own to settle on. Each is the top few
   rows of a long, low blob of noise, so it reads as a pad with the dark needles showing again below it; they gather where the
   needles are lit. `body` and `tone` are the smoothed shape and lightness of the needles. */
function pads({ H }, { w, h, fine, x: left }, k, out, mass, body, tone, n) {
  const U = H / 300,
    thick = 2.4 * U * RANGES[k].deep * fine,
    big = box(w, h, Math.round(3 * U * fine), (o) => mass(o)), // only a broad mass of them, not a tuft or a few stems
    whole = (2 * Math.round(3 * U * fine) + 1) ** 2,
    blob = (o, x, y) => n((left + x / fine) * 0.15, (y / fine) * 0.3, 7) + (tone(o) - 7) * 0.03 > 0.66
  for (let y = 1; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = y * w + x
      if (out[o] || !mass(o) || big[o] < whole * 0.55 || !body(o) || !blob(o, x, y)) continue
      const X = left + x / fine,
        rows = Math.max(fine, Math.round(thick * (0.45 + n(X * 0.5, y * 0.05, 8) * 1.1))) // a lumpy lower edge
      let r = 1
      while (r <= rows && y - r >= 0 && blob(o - r * w, x, y - r) && body(o - r * w)) r++
      if (r > rows) continue // deeper in the blob than snow lies
      out[o] = r <= fine ? LIT : r > rows - fine && rows > fine * 2 ? UNDER : BODY
    }
}

/* Clear away snow in patches of fewer than `least` pixels, which read as specks rather than snow lying. */
function tidy(out, w, h, least) {
  const seen = new Uint8Array(w * h),
    stack = []
  for (let o = 0; o < w * h; o++) {
    if (!out[o] || seen[o]) continue
    const patch = [o]
    seen[o] = 1
    stack.push(o)
    while (stack.length) {
      const q = stack.pop(),
        x = q % w
      for (const r of [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w])
        if (r >= 0 && r < w * h && out[r] && !seen[r]) {
          seen[r] = 1
          patch.push(r)
          stack.push(r)
        }
    }
    if (patch.length < least) for (const q of patch) out[q] = 0
  }
}

/* The end of each cap that faces away from the sun, `away`, turns a step cooler. */
function shade(out, w, h, fine, away) {
  const was = out.slice()
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = y * w + x,
        v = was[o],
        x2 = x + away * fine * 2
      if (!v || v > BODY) continue
      if (x2 < 0 || x2 >= w || !was[o + away * fine * 2] || !was[o + away * fine]) out[o] = v + 1
    }
}

/* ---- Falling snow ---- */

/* Each depth: which range it is drawn after, how many flakes for each 10 000 pixels of view, how fast they fall and drift in
   painted pixels a second, how strongly they show, and how many of them are crosses. */
export const DEPTHS = [
  { k: 1, many: 6, fall: 6, sway: 1.5, shown: 0.6, cross: 0 },
  { k: 3, many: 4.5, fall: 11, sway: 2.5, shown: 0.85, cross: 0 },
  { k: 5, many: 2.4, fall: 19, sway: 4, shown: 1, cross: 0.14 },
]

/* The flakes of one depth: where each starts, its speed and the phase of its sway. They come from the seed, so a still picture
   always shows the same scattering. */
export function flakes(s, i) {
  const { W, H } = s,
    { many, cross } = DEPTHS[i],
    r = rng(s.seed, `flakes${i}`),
    count = Math.round((W * H * many) / 10000)
  return Array.from({ length: count }, (_, j) => ({
    x: r() * W,
    y: r() * H,
    speed: 0.75 + r() * 0.5,
    phase: r() * 40,
    shape: r() < cross ? (j % 2 ? 2 : 1) : 0, // 1 a plus, 2 a cross
  }))
}

/* Draw one depth of falling snow on `g`, at time `t`, the land having slid by `gone`. */
export function snowfall(s, i, g, gone) {
  const { W, H, big, look, t } = s,
    { fall, sway, shown } = DEPTHS[i],
    list = (s.pads.flakes ??= [])[i] ?? (s.pads.flakes[i] = flakes(s, i))
  g.globalAlpha = shown
  g.fillStyle = look.flake
  for (const f of list) {
    const y = (((f.y + t * fall * f.speed) % (H + 8)) + H + 8) % (H + 8) - 4,
      x = ((((f.x + Math.sin(t * 0.6 + f.phase) * sway + t * sway * 0.4 - gone) % (W + 8)) + W + 8) % (W + 8)) - 4,
      X = Math.round(x) * big,
      Y = Math.round(y) * big
    g.fillRect(X, Y, big, big)
    if (f.shape === 1) {
      g.fillRect(X - big, Y, big * 3, big)
      g.fillRect(X, Y - big, big, big * 3)
    } else if (f.shape === 2)
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(X + a * big, Y + b * big, big, big)
  }
  g.globalAlpha = 1
}

/* How far range k has slid, for the depth of snow drawn with it. */
export const slid = (s, i) => s.sail * (SPEED[Math.min(4, DEPTHS[i].k)] ?? 0)
