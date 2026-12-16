/* The night sky: faint stars scattered by the seed, and two constellations that never set over Britain. */

import { clamp } from './materials.js'
import { rng } from './random.js'

/* Degrees across and up from the middle of each, worked out from the stars' real positions. `at` is its place in the view. */
const CONSTELLATIONS = [
  {
    at: [0.61, 0.13], // the Plough, from the end of its handle and round the bowl
    stars: [
      [-11.1, -6.7],
      [-7.8, -1.1],
      [-3.6, 0],
      [1.7, 1],
      [4.8, -2.3],
      [12, 0.4],
      [11.8, 5.8],
    ],
    joins: [0, 1, 2, 3, 4, 5, 6, 3],
  },
  {
    at: [0.85, 0.2], // Cassiopeia, the W
    stars: [
      [6.4, -0.9],
      [2.5, -3.5],
      [0.4, 0.7],
      [-3.3, 0.2],
      [-6.8, 3.7],
    ],
    joins: [0, 1, 2, 3, 4],
  },
]

/* Add stars to a sky `wide` pixels across, with `light(o, t)` brightening pixel o. Returns the bright ones, to twinkle. */
export function stars({ seed, wide, H, shore, sun }, light) {
  const r = rng(seed, 'stars'),
    clear = (x, y) => x > 1 && y > 1 && x < wide - 2 && y < shore - 2 && Math.hypot(x - sun.x, y - sun.y) > sun.r * 1.7,
    bright = []
  for (let i = 0, many = (wide * shore) / 420; i < many; i++) {
    const x = Math.floor(r() * wide),
      y = Math.floor(r() ** 1.4 * shore),
      t = (0.12 + r() ** 4 * 0.75) * clamp(1.15 - y / shore, 0, 1)
    if (clear(x, y)) light(y * wide + x, t)
  }
  for (const { at, stars, joins } of CONSTELLATIONS) {
    const size = H * 0.0105,
      spots = stars.map(([x, y]) => [Math.round(at[0] * wide + x * size), Math.round(at[1] * H - y * size)])
    for (let i = 1; i < joins.length; i++) {
      const [a, b] = [spots[joins[i - 1]], spots[joins[i]]],
        long = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (let d = 4; d < long - 3; d += 2) {
        const x = Math.round(a[0] + ((b[0] - a[0]) * d) / long),
          y = Math.round(a[1] + ((b[1] - a[1]) * d) / long)
        if (clear(x, y)) light(y * wide + x, 0.2)
      }
    }
    for (const [x, y] of spots)
      if (clear(x, y)) {
        light(y * wide + x, 1)
        bright.push([x, y])
      }
  }
  return bright
}
