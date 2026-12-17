/* Paper lanterns floating on the water at night. They drift past as the boat sails, the near ones faster, and whatever stands
   in front of them is painted over them. */

import { brushed } from './brush.js'
import { SPEED } from './materials.js'
import { page } from './page.js'
import { rng } from './random.js'

const PAPER = ['#fff6cf', '#ffe08a', '#fdbb52', '#ee8f35'], // from the flame outwards
  FRAME = '#c9602a',
  BRIM = '#a3501f',
  FLOAT = ['#5b2d1b', '#2c1a1c'],
  GLOW = '#ff9d3c',
  ROUND = 1.3 // how far they drift before coming round again, in widths of the view

/* Put the lanterns on the water: some far off behind the rocks, some close by. None starts beside the boat or its line. */
function scatter({ seed, W, H, shore, bases, boats: [boat] }) {
  const r = rng(seed, 'lanterns'),
    U = H / 300,
    near = (bases[5] - shore) / U + 2, // just in front of the boat
    found = []
  for (let i = 0; i < 200 && found.length < (W / H) * 11; i++) {
    const down = r() < 0.5 ? 11 + r() * 15 : near + r() * 18, // none in between, where its light would cross the boat's reflection
      x = (r() * ROUND - 0.15) * W,
      w = Math.max(3, Math.round((2.2 + down * 0.076) * U)),
      y = shore + down * U
    if (x > boat.float - 20 * U && x < boat.bow + 20 * U) continue
    if (found.some((q) => Math.abs(q.x - x) < (q.w + w) * 2.6 && Math.abs(q.y - y) < (q.w + w) * 0.8)) continue
    found.push({ x, y, w, speed: SPEED[3] + ((SPEED[4] - SPEED[3]) * (down - 8)) / 25, id: r() * 99 })
  }
  return found.sort((a, b) => a.y - b.y)
}

/* A picture of a lantern `w` pixels wide in its pool of light: a paper box showing two sides, on a wooden float. `foot` is the
   row it meets the water. */
function lamp(w, U, big) {
  const h = Math.round(w * 1.12),
    R = Math.round(w * 1.9 + 3 * U),
    size = R * 2 + 1,
    art = new OffscreenCanvas(size * big, size * big),
    g = art.getContext('2d'),
    foot = R + (h >> 1),
    dot = (x, y, colour) => {
      g.fillStyle = colour
      g.fillRect(x * big, y * big, big, big)
    }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      g.globalAlpha = Math.round(Math.max(0, 1 - Math.hypot(x - R, y - R) / R) ** 2 * 6) * 0.055
      dot(x, y, GLOW)
    }
  g.globalAlpha = 1
  for (let b = 0; b < h; b++) {
    const half = (w / 2) * (0.84 + (0.16 * b) / h), // a little wider at the brim
      left = Math.round(R - half),
      right = Math.round(R + half) - 1,
      corner = Math.round(R + half * 0.36)
    for (let x = left; x <= right; x++) {
      const shaded = w > 5 && x > corner,
        away = Math.hypot((x + 0.5 - R - half * (shaded ? 0.7 : -0.3)) / (w * 0.6), (b - h * 0.28) / (h * 0.75)),
        edge = w > 6 && (x === left || x === right || x === corner || b === 0)
      dot(
        x,
        foot - b,
        w > 6 && b === h - 1 ? BRIM : edge ? FRAME : PAPER[Math.max(0, Math.min(3, Math.round(away * 2.6 + (shaded ? 1 : -0.2))))],
      )
    }
  }
  for (let x = Math.round(R - w * 0.6); x <= R + w * 0.6; x++) FLOAT.slice(0, w > 7 ? 2 : 1).forEach((c, i) => dot(x, foot + 1 + i, c))
  return { art, R, foot: foot + (w > 7 ? 3 : 2) }
}

/* Its light on the water: short broken strokes below (x, y), in screen pixels, that thin and redden toward us. */
function streak({ big, t }, { w, id }, x, y, shown) {
  const long = w * 2.4,
    step = Math.floor(t * 3 + id)
  for (let b = 1; b < long; b++) {
    const u = b / long,
      luck = Math.abs(Math.sin(b * 12.9 + step * 78.2 + id) * 437) % 1,
      wide = Math.round(w * (0.95 - u * 0.6) * (0.45 + 0.55 * luck)),
      sway = Math.round(Math.sin(b * 1.3 + t * 1.7 + id) * (0.3 + u * w * 0.16))
    if (b % 3 === 2 || wide < 1) continue
    page.g.globalAlpha = 0.85 * (1 - u) ** 0.8 * shown
    page.g.fillStyle = u < 0.25 ? '#ffcf73' : u < 0.6 ? '#ee9440' : '#b9602f'
    page.g.fillRect(x + (sway - (wide >> 1)) * big, (y + b) * big, wide * big, big)
  }
}

/* Draw the lanterns that meet the water between two rows. Those by the boat fade out while someone is fishing. */
export function lanterns(s, from, to) {
  if (!s.look.lanterns || !s.ready) return
  const { big, t, W, H, pads } = s,
    U = H / 300,
    round = W * ROUND,
    [boat] = s.boats
  s.lanterns ??= scatter(s)
  pads.lamps ??= {}
  brushed(s, 'boat', () => {
    for (const q of s.lanterns) {
      if (q.y < from || q.y >= to) continue
      const gone = q.x + W * 0.15 - s.sail * q.speed + Math.sin(t * 0.11 + q.id) * 4 * U,
        at = (((gone % round) + round) % round) - W * 0.15,
        close = at > boat.float - 24 * U && at < boat.bow + 12 * U,
        shown = close ? 1 - (s.zoom ?? 0) : 1,
        x = Math.round(at * big),
        y = Math.round(q.y + Math.sin(t * 0.8 + q.id) * 0.7),
        { art, R, foot } = (pads.lamps[q.w] ??= lamp(q.w, U, big))
      if (!shown) continue
      streak(s, q, x, y, shown)
      page.g.globalAlpha = (0.93 + 0.07 * Math.sin(t * 6 + q.id * 3)) * shown
      page.g.drawImage(art, x - R * big, (y - foot + 1) * big)
    }
    page.g.globalAlpha = 1
  })
}
