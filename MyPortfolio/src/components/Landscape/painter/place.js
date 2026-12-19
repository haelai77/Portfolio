/* What a seed decides about a picture besides its land: the sky, the mist that drifts by, and where the picture melts away. */

import { clouds, compose } from './land.js'
import { brim, clamp, ease, reach } from './materials.js'
import { bayer, noise } from './random.js'

/* The sky and the edges of a picture of W x H pixels. `quiet` is how far land dissolves into the sky behind the words, and
   `fade` how the picture thins out into the page: at its foot and, on a wide screen, slightly round its top and right side. */
export function outline(seed, W, H, calm) {
  const { shore, sun } = compose(seed, W, H, calm),
    quiet = new Uint8Array(W * H),
    fade = new Uint8Array(W * H),
    open = Math.min(W * 0.47, sun.x - sun.r * 1.2), // the sky behind the words ends before the sun, or it would shine through the cliffs
    soak = noise(`${seed}/edge`).n // the paper takes the paint unevenly
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const b = bayer(x, y)
      if (calm) {
        const wisp = (soak(x * 0.02, y * 0.035, 1) - 0.5) * 0.5,
          across = clamp((open - x) / (W * 0.13) + wisp * ease(0, W * 0.05, open - x), 0, 1),
          up = clamp((0.54 - y / H) / 0.24 + wisp, 0, 1)
        quiet[y * W + x] = clamp(Math.round(across * up ** 0.8 * 16 + b), 0, 16)
      }
      /* Only the last rows, all page at the very end: above them the rolling waves make the edge (see `swells`). Toward
         the side of a wide picture the foot's edge sweeps up, so the bottom corners are rounded off into the page (see `reach`). */
      const [from, gone] = reach(x, W, calm),
        swept = (1 - gone) / 0.2, // how far into a corner this is
        foot = Math.max(0, y / H - from) / (gone - from)
      if (foot) {
        /* The painting thins into the page smoothly, with no steps. Kept as 0 to 255. */
        /* Its edge is cut by the waves: long level tongues of water reach out into the page, and of page into the
           water, each a wave's length and a wave's height, with stray ones lying beyond the edge. */
        const wave = (soak(x * 0.006, y * 0.17, 5) - 0.5) * 0.8 + (soak(x * 0.02, y * 0.36, 6) - 0.5) * 0.3,
          t = clamp((foot + wave * (1 - 0.6 * swept) * Math.min(1, foot * 1.6, (1 - foot) * 6) - 0.5) * (1.4 - 0.4 * swept) + 0.5, 0, 1) // calmer in the corners
        fade[y * W + x] = Math.round(t * t * (3 - 2 * t) * 255)
      }
      if (calm) {
        /* A wide picture's top and right side fade out softly over a narrow rim, which is a little wider in some places
           than in others. The left side is the right's, turned round (see `pads.side`). */
        const m = brim(W) * (0.75 + soak(x * 0.02, y * 0.02, 9) * 0.5),
          round = brim(W) * 2, // the top corner is rounded, not square
          [a, b] = [round - (W - 1 - x), round - y],
          inside = a > 0 && b > 0 ? round - Math.hypot(a, b) : Math.min(W - 1 - x, y),
          rim = clamp(1 - inside / m, 0, 1)
        if (rim) fade[y * W + x] = Math.max(fade[y * W + x], Math.round(rim * rim * (3 - 2 * rim) * 0.45 * 255)) // never even half page: a hint, not a border
      }
    }
  return { shore, sun, cloud: clouds(seed, W, H, sun, shore, H / 300, calm), quiet, fade }
}

/* The loose mist that drifts by, `long` pixels before it repeats. */
export function drifting(seed, long, tall) {
  const fog = noise(`${seed}/mist`),
    mist = new Float32Array(long * tall)
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < long; x++) {
      const u = x / long,
        f = (o) => fog.fbm((x + o) * 0.012, y * 0.07, 0, 3)
      mist[y * long + x] = (f(0) * (1 - u) + f(-long) * u - 0.46) * 4 * Math.sin(((y + 0.5) / tall) * Math.PI)
    }
  return mist
}
