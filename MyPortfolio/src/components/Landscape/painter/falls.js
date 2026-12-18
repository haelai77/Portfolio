/* Waterfalls. Now and then one runs down the barest face of a near cliff. The land only holds where the water is; how it moves
   is a short loop of pictures laid over that. */

import { FALL } from './materials.js'
import { bayer, hash, noise, rng } from './random.js'

const TALL = 45, // the least bare rock worth one, in parts of 1/300 of the view's height
  FRAMES = 24,
  RATE = 14 // pictures a second

/* Every column of the buttresses `parts`, back to front, that water could come down: how far it would drop before a nearer one hides
   it, and what that is `worth`. The side facing the sun (`way`) is worth more, as trees in front tend to cover the other. */
export function drops(parts, way) {
  const left = Math.min(...parts.map((b) => b.x0)),
    right = Math.max(...parts.map((b) => b.x0 + b.w)),
    all = []
  parts.forEach(({ x0, w, top, base }, part) => {
    for (let i = Math.ceil(w * 0.25); i < w * 0.75; i++) {
      const end = parts.slice(part + 1).reduce((y, b) => Math.min(y, b.top[x0 + i - b.x0] ?? y), base),
        drop = end - top[i],
        along = (x0 + i - left) / (right - left)
      all.push({ part, i, drop, worth: drop * (0.4 + (way > 0 ? along : 1 - along)) })
    }
  })
  return all
}

/* Which of those drops gets a waterfall: the one worth most, if it is long enough. Nothing for some cliffs, as `odds` is the
   chance of having one. */
export function spring(seed, parts, U, way, odds) {
  const r = rng(`${seed}/torrent`, Math.round(parts[0].id * 1000))
  if (r() > odds) return null
  const best = drops(parts, way).reduce((best, d) => (d.drop > TALL * U && d.worth > (best?.worth ?? 0) ? d : best), null)
  if (best) parts[best.part].cut = parts[best.part].top[best.i] + best.drop // where a nearer rock hides it, for its splash
  return best
}

/* Smoothstep from 0 at `a` to 1 at `b`. */
const ease = (a, b, x) => {
  const f = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return f * f * (3 - 2 * f)
}

/* Where the water runs in each row from `from` to `base`: down the darkest gully near column `x`, smoothed so it bends gently,
   and stepped sideways in a smooth curve at each ledge in `ledges`. Read from the rock before any of it is wet. */
function course(t, P, x, from, base, ledges, U) {
  const reach = Math.round(5 * U),
    raw = []
  for (let y = from; y <= base; y++) {
    let best = x,
      dark = -1
    for (let c = x - reach; c <= x + reach; c++) {
      const o = y * P + c,
        v = [t[o - 1], t[o], t[o + 1]].reduce((s, k) => s + (k < 16 ? k : 8), 0) - Math.abs(c - x) * 0.4
      if (v > dark) (dark = v), (best = c)
    }
    raw.push(best)
  }
  let path = raw
  for (let pass = 0; pass < 3; pass++) {
    const k = Math.round(5 * U) // a wide running mean, three times over, so the bends are long and soft
    path = path.map((_, j) => {
      const lo = Math.max(0, j - k),
        hi = Math.min(path.length - 1, j + k)
      return path.slice(lo, hi + 1).reduce((s, v) => s + v, 0) / (hi + 1 - lo)
    })
  }
  return path.map((m, j) => ledges.reduce((m, l) => m + l.shift * ease(l.y - from, l.y - from + 6 * U, j), m))
}

/* Run the water down a buttress already painted into layer `t`. It pours thin over the lip where the bushes on top end, follows
   the gullies in the rock, and fills out as it drops. At a ledge or two it steps aside, spreading into a short cascade before it
   gathers again; now and then a strand splits off and rejoins. Where a nearer rock hides it (`cut`, from `spring`), it bursts into
   spray. Its sides thin out in an ordered dither, and the rock beside it is darkened, most where it is nearest the water. */
export function pour(t, P, n, { x0, top, base, h, id, cut = base }, i, U) {
  let from = Math.max(0, Math.round(top[i] + h * 0.05))
  for (let rock = 0; rock < 4 * U && from < base; from++) rock = t[from * P + x0 + i] < 16 ? rock + 1 : 0
  from -= Math.round(4 * U)
  from = Math.max(0, from)
  const end = Math.min(base, Math.round(cut)),
    span = end - from,
    seed = hash(`falls/${id}`),
    many = span > 70 * U ? 1 + (seed % 3) : span > 40 * U ? 1 : 0,
    ledges = Array.from({ length: many }, (_, k) => ({
      y: from + Math.round(span * (0.25 + (0.5 * (k + 0.3 + ((seed >> (4 + k * 4)) % 8) / 20)) / many)),
      shift: (((seed >> (16 + k * 3)) & 1) * 2 - 1) * (2.5 + ((seed >> (20 + k * 2)) % 4) * 0.8) * U,
    })),
    strand = span > 50 * U && (seed >> 28) % 2 ? { y: from + Math.round(span * 0.45), long: 22 * U, side: seed & 1 ? 1 : -1 } : null,
    path = course(t, P, x0 + i, from, base, ledges, U),
    spray = 9 * U // rows above the cut where it breaks up
  for (let y = from; y <= base; y++) {
    const v = (y - from) / U,
      low = Math.min(1, Math.max(0, 1 - (end - y) / spray)), // 0 above the spray, 1 at the cut
      middle = path[y - from],
      fall = ledges.reduce((b, l) => b + Math.sin(Math.PI * ease(l.y, l.y + 9 * U, y)) * (1 - ease(l.y, l.y + 9 * U, y) * 0.3), 0), // the cascade below a ledge
      half = (0.7 + ease(0, 90, v) * 1.6 + (n(v * 0.05, id, 83) - 0.5) * 0.4 + fall * 2.2 + low * low * 1.8) * U,
      thin = (1.4 + fall * 1.6 + low * 3) * U, // how far the dithered edge reaches
      wet = half + thin + (1.2 + n(v * 0.06, id, 84) * 0.6) * U,
      off = strand ? Math.sin(Math.PI * ease(strand.y, strand.y + strand.long, y)) * 2.6 * U : 0 // the strand's distance from the rest
    for (let x = Math.max(0, Math.round(middle - wet - off)); x <= middle + wet + off && x < P; x++) {
      const o = y * P + x,
        d = Math.abs(x - middle),
        e = off > 0.3 * U ? Math.abs(x - (middle + strand.side * (half + off))) : Infinity // distance from the split-off strand
      if (e <= 0.6 * U && bayer(x, y) + 0.5 < 1 - e / (0.9 * U)) t[o] = FALL
      else if (d <= half || (d <= half + thin && bayer(x, y) + 0.5 < 1 - (d - half) / thin)) t[o] = FALL
      else if (t[o] < 16) t[o] = Math.min(15, t[o] + Math.round(1 + 2.5 * Math.max(0, 1 - (d - half) / (wet - half)) + bayer(x, y)))
    }
  }
}

/* A packed colour part way from `a` to `b`; past `b` when `f` is over 1, staying in the theme's own ramp. */
const blend = (a, b, f) => {
  let c = 0xff000000
  for (let s = 0; s < 24; s += 8) {
    const v = ((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f
    c |= Math.round(Math.min(255, Math.max(0, v))) << s
  }
  return c >>> 0
}

/* The colour of each pixel of `art` (the piece as painted, `w` pixels across in `t`) in rows `top`..`foot`, read as `at(x, y)`. */
function painted(art, w, top, foot) {
  const g = art.getContext('2d'),
    k = art.width / w,
    rows = Math.max(1, Math.ceil((foot + 1 - top) * k)),
    px = new Uint32Array(g.getImageData(0, Math.floor(top * k), art.width, rows).data.buffer)
  return (x, y) => px[Math.min(rows - 1, Math.floor((y - top + 0.5) * k)) * art.width + Math.floor((x + 0.5) * k)]
}

/* The pictures of the water moving in piece `p`, drawn by `pad`, after Mark Ferrari's colour cycling: every pixel stays put and
   steps through a short loop of tones, each column a little out of phase with its neighbours, so pale streaks seem to slide down.
   The water is laid over the rock behind it, thickest in the middle, so its sides stay dark and let the rock through. The lip
   catches the light and the spray at the foot glitters. With where they go, in painted pixels; nothing if the piece has none. */
export function flow({ t, w, fine, art }, [bright, dim], U, pad) {
  const wet = []
  t.forEach((v, o) => v === FALL && wet.push(o))
  if (!wet.length) return null
  const n = noise('fall').n,
    round = 22 * U, // rows in one turn of the loop
    tone = [0.1, 0.4, 0.85].map((f) => blend(bright, dim, f)), // highlight, light, body
    xs = wet.map((o) => o % w),
    left = xs.reduce((a, b) => Math.min(a, b)),
    wide = xs.reduce((a, b) => Math.max(a, b)) + 1 - left,
    top = (wet[0] / w) | 0,
    foot = (wet.at(-1) / w) | 0,
    seen = art?.getContext ? painted(art, w, top, foot) : null,
    rows = new Map() // the outermost wet pixels in each row, [first, last]
  for (const o of wet) {
    const y = (o / w) | 0,
      e = rows.get(y)
    if (e) e[1] = o % w
    else rows.set(y, [o % w, o % w])
  }
  const lip = new Map() // the first wet row in each column
  for (const o of wet) if (!lip.has(o % w)) lip.set(o % w, (o / w) | 0)
  const at = new Float32Array(wet.length), // where in the loop each pixel starts
    thick = new Float32Array(wet.length), // how much of the rock the water hides
    rock = new Uint32Array(wet.length), // the rock behind, guessed from either side
    kind = new Uint8Array(wet.length) // 0 falling, 2 lip, 3 spray
  wet.forEach((o, j) => {
    const x = o % w,
      y = (o / w) | 0,
      [first, last] = rows.get(y),
      side = (x) => (seen && t[y * w + x] < 16 ? seen(x, y) : 0),
      a = side(first - 1),
      b = side(last + 1),
      half = Math.max(1, (last - first) / 2),
      inner = 1 - Math.abs(x - (first + last) / 2) / half // 1 in the middle, 0 at the sides
    rock[j] = a && b ? blend(a, b, (x - first + 1) / (last - first + 2)) : a || b || blend(bright, dim, 1.6)
    thick[j] = 0.25 + 0.45 * Math.min(1, inner * 1.8)
    // streaks follow the water's own line, so they bend and step with it rather than run straight down the page
    const lane = Math.round(x - (first + last) / 2)
    at[j] = y / round + n(lane * 0.5, 2, 1) * 1.4 + (hash(`fall/${lane}`) % 1000) / 2500
    kind[j] = foot - y < 7 * U ? 3 : y - lip.get(x) < 1.5 * U ? 2 : 0
    if (kind[j] === 3) at[j] = hash(`spray/${o}`) / 4294967296
  })
  const frames = Array.from({ length: FRAMES }, (_, f) =>
    pad(wide, foot + 1 - top, (px) => {
      wet.forEach((o, j) => {
        const x = o % w,
          y = (o / w) | 0,
          p = (at[j] - f / FRAMES + 9) % 1,
          fade = (y - top) / Math.max(1, foot - top) // streaks dull as they fall
        const [c, more] = // the tone, and how much more of the rock it hides
          kind[j] === 2
            ? [tone[y - lip.get(x) < 0.6 * U ? 0 : 1], 0.35]
            : kind[j] === 3
              ? p < 0.15 ? [tone[0], 0.3] : p < 0.5 ? [tone[1], 0.2] : [tone[2], 0]
              : p < 0.05 - fade * 0.03 ? [tone[0], 0.35] : p < 0.3 ? [tone[1], 0.2] : p > 0.62 && p < 0.8 ? [tone[2], -0.15] : [tone[2], 0]
        px[(y - top) * wide + x - left] = blend(rock[j], c, Math.min(1, Math.max(0.2, thick[j] + more)))
      })
    }),
  )
  return { x: left / fine, y: top / fine, frames }
}

/* The picture to show after `time` seconds. */
export const falling = ({ frames }, time) => frames[Math.floor(time * RATE) % FRAMES]
