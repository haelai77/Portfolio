/* The near side of the Moon as it really looks: its dark seas, and the bright craters that splashed pale dust over them.
   Places are worked out from their latitude and longitude, in radii from the middle with north up. */

import { ease } from './materials.js'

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
  const du = (n.fbm(u * 4, v * 4, 71, 3) - 0.5) * 0.22,
    dv = (n.fbm(u * 4, v * 4, 72, 3) - 0.5) * 0.22
  let sea = 0,
    dust = 0
  for (const [x, y, w, h] of SEAS) sea += 1 - ease(0.55, 1.5, Math.hypot((u + du - x) / w, (v + dv - y) / h))
  sea = ease(0.1, 1.1, sea) // where two meet they run together
  for (const [x, y, size, reach] of CRATERS) {
    const far = Math.hypot(u - x, v - y),
      ray = ease(0.5, 0.72, n.n(Math.atan2(v - y, u - x) * 3.2 + 9, reach * 40, 73)) // a streak in some directions, not others
    dust = Math.max(
      dust,
      far < size ? 1 : Math.max(0, 1 - far / (size * 3)) * 0.8,
      ray * Math.max(0, 1 - far / reach) * 0.6,
    )
  }
  const ground = 0.1 + (n.fbm(u * 7, v * 7, 74, 3) - 0.5) * 0.3,
    floor = 0.62 + (n.fbm(u * 3, v * 3, 75, 3) - 0.5) * 0.5,
    round = ease(0.3, 1.3, Math.hypot(u + 0.35, v + 0.35)) * 0.6 // lit from the upper left, so it looks like a ball
  return (ground + (floor - ground) * sea) * (1 - dust * 0.85) + round
}
