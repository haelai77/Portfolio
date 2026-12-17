/* Waterfalls. Now and then one runs down the barest face of a near cliff. The land only holds where the water is; how it moves
   is a short loop of pictures laid over that. */

import { FALL } from './materials.js'
import { noise, rng } from './random.js'

const TALL = 45, // the least bare rock worth one, in parts of 1/300 of the view's height
  FRAMES = 8,
  RATE = 11 // pictures a second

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
  return drops(parts, way).reduce((best, d) => (d.drop > TALL * U && d.worth > (best?.worth ?? 0) ? d : best), null)
}

/* Run the water down a buttress already painted into layer `t`. It starts where the bushes on top end, steps sideways at a ledge
   or two, widens and splits into strands as it goes, and wets the rock beside it. */
export function pour(t, P, n, { x0, top, base, h, id }, i, U) {
  let from = Math.max(0, Math.round(top[i] + h * 0.05))
  for (let rock = 0; rock < 4 * U && from < base; from++) rock = t[from * P + x0 + i] < 16 ? rock + 1 : 0
  from -= Math.round(4 * U)
  for (let y = Math.max(0, from); y <= base; y++) {
    const v = (y - from) / U,
      ledge = Math.floor(v / 34 + n(id, 4, 81)),
      middle = x0 + i + (n(ledge * 5.1 + id, 1, 81) - 0.5) * 7 * U + (n(v * 0.08, id, 82) - 0.5) * 2 * U,
      half = (0.7 + Math.min(1, v / 80) * 2.2 + (n(v * 0.2, id, 83) - 0.5) * 1.1) * U,
      wet = half + (0.8 + n(v * 0.15, id, 84)) * U
    for (let x = Math.max(0, Math.round(middle - wet)); x <= middle + wet && x < P; x++) {
      const o = y * P + x
      const split = v > 12 && n(((x - middle) / U) * 0.9 + id, v * 0.035, 85) > 0.6 // rock shows between the strands
      if (Math.abs(x - middle) <= half && !split) t[o] = FALL
      else if (t[o] < 16) t[o] = Math.min(15, t[o] + 4)
    }
  }
}

/* The pictures of the water moving in piece `p`, drawn by `pad`: strands of light and dark that slide down and come round again.
   With where they go, in painted pixels; nothing if the piece has no waterfall. */
export function flow({ t, w, fine }, [bright, dim], U, pad) {
  const wet = []
  t.forEach((v, o) => v === FALL && wet.push(o))
  if (!wet.length) return null
  const n = noise('fall').n,
    round = Math.round(13 * U), // rows before the pattern repeats
    xs = wet.map((o) => o % w),
    left = xs.reduce((a, b) => Math.min(a, b)),
    wide = xs.reduce((a, b) => Math.max(a, b)) + 1 - left,
    top = (wet[0] / w) | 0,
    foot = (wet.at(-1) / w) | 0
  const frames = Array.from({ length: FRAMES }, (_, f) =>
    pad(wide, foot + 1 - top, (px) => {
      for (const o of wet) {
        const x = o % w,
          y = (o / w) | 0,
          at = (y / round + n(x * 0.45, 2, 1) * 2 + n(x * 3.1, 5, 2) * 0.5 - f / FRAMES + 9) % 1
        if (at < 0.42) px[(y - top) * wide + x - left] = bright
        else if (at > 0.6 && at < 0.82) px[(y - top) * wide + x - left] = dim
      }
    }),
  )
  return { x: left / fine, y: top / fine, frames }
}

/* The picture to show after `time` seconds. */
export const falling = ({ frames }, time) => frames[Math.floor(time * RATE) % FRAMES]
