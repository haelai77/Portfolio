/* The near side of the Moon as it really looks: its dark seas, and the bright craters that splashed pale dust over them.
   Places are worked out from their latitude and longitude, in radii from the middle with north up, then the whole face is tilted. */

import { ease } from './materials.js'

const TILT = (40 * Math.PI) / 180 // how far it leans anticlockwise, as it does on its way down

/* Latitude and longitude of each sea's middle, then how wide and tall it looks from here. */
const SEAS = [
  [33, -16, 0.31, 0.27], // Rains
  [28, 18, 0.19, 0.17], // Serenity
  [8, 31, 0.23, 0.19], // Tranquillity
  [17, 59, 0.08, 0.12], // Crises
  [-6, 51, 0.12, 0.19], // Fertility
  [-15, 35, 0.09, 0.1], // Nectar
  [-20, -16, 0.2, 0.17], // Clouds
  [-24, -39, 0.11, 0.12], // Moisture
  [20, -54, 0.19, 0.34], // the Ocean of Storms
  [2, -38, 0.27, 0.2],
  [-9, -23, 0.17, 0.12],
  [57, 0, 0.4, 0.05], // Cold
  [13, 4, 0.08, 0.06], // Vapours
].map(([lat, lon, w, h]) => [...place(lat, lon), w, h])

/* Latitude and longitude of each bright crater, its size, and how far its rays reach. */
const CRATERS = [
  [-43, -11, 0.045, 0.75], // Tycho
  [10, -20, 0.045, 0.26], // Copernicus
  [8, -38, 0.028, 0.17], // Kepler
  [24, -47, 0.03, 0.13], // Aristarchus
  [-9, 61, 0.025, 0.15], // Langrenus
].map(([lat, lon, size, reach]) => [...place(lat, lon), size, reach])

/* Where a latitude and longitude fall on the disc. */
function place(lat, lon) {
  const r = Math.PI / 180
  return [Math.sin(lon * r) * Math.cos(lat * r), -Math.sin(lat * r)]
}

/* How dark the Moon is at (u, v), from 0, bright, to 1. `n` roughens the shores and mottles the ground. */
export function moonlit(n, u, v) {
  const x = u * Math.cos(TILT) - v * Math.sin(TILT),
    y = u * Math.sin(TILT) + v * Math.cos(TILT), // the same place with north up
    dx = (n.fbm(x * 5, y * 5, 71, 3) - 0.5) * 0.2,
    dy = (n.fbm(x * 5, y * 5, 72, 3) - 0.5) * 0.2
  let sea = 0,
    dust = 0
  for (const [a, b, w, h] of SEAS) sea += 1 - ease(0.7, 1.35, Math.hypot((x + dx - a) / w, (y + dy - b) / h))
  sea = ease(0.15, 0.85, sea) // where two meet they run together
  for (const [a, b, size, reach] of CRATERS) {
    const far = Math.hypot(x - a, y - b),
      ray = ease(0.45, 0.75, n.n(Math.atan2(y - b, x - a) * 3.2 + 9, reach * 40, 73)), // a streak in some directions, not others
      fade = Math.max(0, 1 - far / reach)
    dust = Math.max(dust, far < size ? 1 : fade * fade * 0.6 + ray * fade * 0.6)
  }
  const ground = 0.44 + (n.fbm(x * 9, y * 9, 74, 3) - 0.5) * 0.5,
    floor = 0.86 + (n.fbm(x * 6, y * 6, 75, 3) - 0.5) * 0.5,
    edge = ease(0.8, 1.05, Math.hypot(u, v)) * 0.2 // it darkens only at the very rim, as a full moon is lit from the front
  return (ground + (floor - ground) * sea) * (1 - dust * 0.85) + edge
}
