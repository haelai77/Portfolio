/* The robot's rod, line and float, drawn live over the boat so they can move when a visitor takes the rod. */

import { css } from './colour.js'
import { page } from './page.js'
import { boatNow, bob } from './water.js'

/* What the game asks for, 0 to 1: how far the float is under, how hard the line is pulled, how close the fish has been
   brought in, and how near the surface it is. `now` follows `want` smoothly. */
const want = { dip: 0, pull: 0, near: 0, shade: 0 },
  now = { ...want }

/* Take a message from the game. */
export const play = (part) => Object.assign(want, part)

/* Wipe the rod that came with the boat's picture; its reflection is left. */
export function unrig(boat, big) {
  const g = boat.art.getContext('2d')
  for (const [x, y] of boat.tackle.pixels) g.clearRect((x - boat.x) * big, (y - boat.y) * big, big, big)
}

/* Where the line meets the water. A hooked fish darts about, and comes in toward the boat. */
export function floatAt(s) {
  const { float, tackle } = boatNow(s),
    dart = (Math.sin(s.t * 2.3) * 0.6 + Math.sin(s.t * 5.1) * 0.4) * 5 * now.pull
  return float + (tackle.hand[0] - 3 - float) * now.near * 0.8 + dart * (1 - now.near * 0.6)
}

/* Draw the fish's shadow, the rod, the line and the float. */
export function tackle(s) {
  for (const k in now) now[k] += (want[k] - now[k]) * Math.min(1, (s.dt ?? 1) * (k === 'dip' ? 14 : 6))
  const { big, t, look } = s,
    boat = boatNow(s),
    { hand, reach, lift } = boat.tackle,
    inks = look.ramps[5],
    water = s.bases[5],
    rise = bob(s),
    float = floatAt(s),
    dot = (x, y, ink) => {
      page.g.fillStyle = ink
      page.g.fillRect(Math.round(x * big), Math.round(y * big), big, big)
    }
  if (now.shade > 0.02) {
    const long = reach * 0.42,
      x = float - Math.cos(t * 1.3) * (1 - now.dip) * long * (1.6 - now.shade)
    page.g.globalAlpha = now.shade * 0.42
    page.g.fillStyle = css(look.ramps[5][15])
    for (let row = -2; row <= 2; row++) {
      const half = long * Math.sqrt(1 - (row / 2.6) ** 2)
      page.g.fillRect(Math.round((x - half) * big), Math.round((water + 4 + row) * big), Math.round(half * 2) * big, big)
    }
    page.g.globalAlpha = 1
  }
  // pulled, the rod's tip comes down and in
  const bend = now.pull * (0.42 + 0.08 * Math.sin(t * 9)),
    rod = (u) => [hand[0] - reach * u * (1 - bend * 0.15), hand[1] + rise - lift * (Math.sin((u * Math.PI) / 2) - bend * u ** 3)],
    [tipX, tipY] = rod(1),
    wood = css(inks[14]),
    thread = css(inks[12])
  for (let i = 0; i <= reach * 1.5; i++) dot(...rod(i / (reach * 1.5)), wood)
  const drop = Math.max(1, water - tipY),
    slack = 1.4 - now.pull * 0.4
  for (let b = 1; b <= drop; b++) dot(tipX + (float - tipX) * (b / drop) ** slack, tipY + b, thread)
  boat.tackle.float.forEach((v, i) => {
    const y = i - 3 + now.dip * 5
    if (y > 0.5) return
    dot(float, water + y, css(inks[v]))
    dot(float + 1, water + y, css(inks[v]))
  })
}
