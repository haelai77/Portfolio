/* What a seed decides about a picture besides its land: the sky, the mist that drifts by, and where the picture melts away. */

import { clouds, compose } from './land.js'
import { clamp, ease } from './materials.js'
import { bayer, noise } from './random.js'

/* The sky and the edges of a picture of W x H pixels. `quiet` is how far land dissolves into the sky behind the words, and
   `fade` how the picture thins out into the page: at the foot and, on a wide screen, down the right side, curving round the
   corner between them. */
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
      const side = calm ? Math.max(0, x / W - 0.91) / 0.09 : 0,
        foot = Math.max(0, y / H - 0.78) / 0.22,
        near = Math.min(1, Math.hypot(side, foot))
      if (near) {
        const t = near + (soak(x * 0.025, y * 0.025, 0) - 0.5) * near * (1 - near) * 2
        fade[y * W + x] = clamp(Math.round(t ** 1.6 * 16 + (soak(x * 0.12, y * 0.12, 2) - 0.5) * 1.2), 0, 16) // flat steps with wandering edges, so nothing in it reads as a screen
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
