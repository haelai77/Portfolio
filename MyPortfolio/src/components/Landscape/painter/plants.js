/* Plants too fine for the tidy-up that land gets: grass, reeds and bamboo, drawn a blade and a leaf at a time. `U` is the size
   of the view, and `ground(x)` the row where the rock starts. */

import { BARK, CLEAR, SCRUB, clamp } from './materials.js'

/* A pen that sets single pixels of a layer. */
const pen = (t, W, H) => (x, y, v) => {
  x = Math.round(x)
  y = Math.round(y)
  if (x >= 0 && x < W && y >= 0 && y < H) t[y * W + x] = v
}

/* A green, from 0 dark to 15 light. */
const green = (tone) => SCRUB + clamp(Math.round(tone), 0, 15)

/* One blade from its root, curving over as it goes: dark at the root, light along the bend. */
function blade(dot, x, y, tall, bend, tone, thick = false) {
  for (let up = 0; up <= tall; up += 0.5) {
    const u = up / tall,
      X = x + bend * tall * u * u,
      Y = y - up * (1 - Math.abs(bend) * 0.35 * u * u)
    dot(X, Y, green(tone - 4 + u * 6))
    if (thick && u < 0.6) dot(X + 1, Y, green(tone - 6 + u * 4))
  }
}

/* Finds where a root at column x holds, near row y, on the land as it is now: its top, or nothing where the land has fallen away. */
export function footing(t, W, H, reach) {
  const land = t.slice()
  return (x, y) => {
    x = Math.round(x)
    if (x < 0 || x >= W) return null
    for (let j = Math.max(0, Math.round(y - reach)); j <= y + reach && j < H; j++) if (land[j * W + x] !== CLEAR) return j
    return null
  }
}

/* A tussock of grass, fanning out from (x, y). Each blade stands on its own `foot`, so none hang past the edge of a rock. */
export function tuft(t, W, H, r, x, y, size, foot) {
  const dot = pen(t, W, H),
    many = 8 + size * (0.6 + r() * 0.4)
  for (let i = 0; i < many; i++) {
    const u = (i / many) * 2 - 1 + (r() - 0.5) * 0.4
    const at = x + u * size * 0.32,
      root = foot(at, y)
    blade(
      root === null ? () => {} : dot,
      at,
      root + 2,
      size * (1 - Math.abs(u) * 0.4) * (0.65 + r() * 0.5),
      u * 0.7 + (r() - 0.5) * 0.2,
      5 + (i / many) * 5 + r() * 3,
    )
  }
}

/* A cattail: a straight stalk with a fat brown head and a thin spike above it. `lean` is how far it tips for each row up. */
function cattail(dot, x, foot, tall, lean, size, tone, U) {
  const fat = Math.max(2, Math.round(U * 2.1)),
    head = Math.max(4, Math.round(size * 0.17)),
    tip = x + lean * tall
  for (let up = 0; up < tall; up++) dot(x + lean * up, foot - up, green(tone))
  for (let b = 0; b < head; b++)
    for (let i = 0; i < fat; i++) {
      const corner = (b === 0 || b === head - 1) && (i === 0 || i === fat - 1)
      if (corner && fat > 2) continue
      dot(tip - lean * b + i - (fat >> 1) + 1, foot - tall + 4 * U + b, BARK + (i === fat - 1 ? 3 : i ? 6 : b < 2 ? 12 : 9))
    }
  for (let b = 0; b < 4 * U; b++) dot(tip, foot - tall + b, BARK + 12)
}

/* A stand of reeds and cattails growing out of the water round (x, y), far ones first. */
export function reeds(t, W, H, r, x, y, size, many, U) {
  const dot = pen(t, W, H),
    stems = Array.from({ length: many }, () => ({ out: (r() + r() - 1) * 0.45, near: r() })).sort((a, b) => a.near - b.near)
  for (const { out, near } of stems) {
    const at = x + out * size,
      foot = y + Math.round(near * 3 * U),
      tall = size * (0.55 + r() * 0.55)
    if (r() < 0.3) cattail(dot, at, foot, tall * 1.22, out * 0.16 + (r() - 0.5) * 0.08, size, 6 + near * 4, U)
    else blade(dot, at, foot, tall, out * 0.5 + (r() - 0.5) * 0.3, 3 + near * 7, near > 0.55)
  }
}

/* A narrow pointed leaf from (x, y), hanging at `aim` (0 is straight down) and fattest a third of the way along. */
function leaf(dot, x, y, long, aim, tone) {
  for (let i = 0; i <= long; i += 0.6) {
    const u = i / long,
      a = aim * (1 - u * 0.35),
      X = x + Math.sin(a) * i,
      Y = y + Math.cos(a) * i
    dot(X, Y, green(tone + (u < 0.15 ? -2 : 1)))
    if (u > 0.12 && u < 0.62) dot(X, Y + 1, green(tone - 2))
  }
}

/* A twig on one `side` of a stem at (x, y), with a fan of leaves at its end and another halfway. `lit` is the side the sun is on. */
function spray(dot, r, x, y, side, lit, scale, tone) {
  const out = (4 + r() * 8) * scale,
    rise = 0.5 + r() * 0.4
  for (let i = 0; i < out; i++) dot(x + side * i, y - i * rise + (i * i) / out / 2, green(tone))
  for (const f of [1, 0.45]) {
    const leaves = 3 + Math.round(r() * 2)
    for (let l = 0; l < leaves; l++)
      leaf(
        dot,
        x + side * out * f,
        y - out * f * rise + (out * f * f) / 2,
        (6 + r() * 5) * scale,
        side * (l * 0.42 - 0.25) + (r() - 0.5) * 0.3,
        tone + 1 + (l / leaves) * 4 + (side === lit ? 1.5 : -1) + r() * 2,
      )
  }
}

/* One jointed stem of bamboo: bare below, bowing at the top under its leaves. `near` is 0 at the back of the grove, 1 at the
   front, and `u` is where it stands across it. */
function stem(dot, r, x, foot, tall, u, near, lit, U) {
  const lean = u * 0.2 + (r() - 0.5) * 0.07,
    arch = u * 0.75 + lit * 0.1 + (r() - 0.5) * 0.15,
    gap = Math.round((9 + r() * 4) * U),
    thick = Math.max(1, Math.round((near > 0.66 ? 3 : near > 0.25 ? 2 : 1.2) * U)),
    tone = 3 + near * 5,
    at = (f) => [x + tall * (lean * f + arch * 0.5 * f ** 3), foot - tall * f * (1 - 0.13 * f ** 3 * (1 + Math.abs(arch)))]
  for (let up = 0; up <= tall; up++) {
    const f = up / tall,
      [a, b] = at(f),
      joint = up % gap,
      wide = Math.max(1, Math.round(thick * (f > 0.8 ? 0.4 : f > 0.6 ? 0.7 : 1)))
    for (let i = 0; i < wide; i++) {
      const across = wide === 1 ? 0.4 : (lit > 0 ? wide - 1 - i : i) / (wide - 1),
        round = across < 0.3 ? 4 : across < 0.7 ? 1.5 : -2
      dot(a + i, b, green(tone + (joint === 0 ? -3 : joint === 1 ? 6 : round)))
    }
  }
  for (let f = 0.42 + r() * 0.1; f < 0.98; f += 0.05 + r() * 0.035)
    spray(dot, r, ...at(f), r() < 0.5 + u * 0.5 ? 1 : -1, lit, (1.05 - Math.abs(f - 0.75) * 0.5) * U, tone)
  spray(dot, r, ...at(1), Math.sign(arch) || 1, lit, 0.8 * U, tone)
}

/* A grove of bamboo round x, about `size` high, with grass at its feet. `lit` is the side the sun is on. */
export function bamboo(t, W, H, r, x, ground, size, lit, U, foot) {
  const dot = pen(t, W, H),
    many = 13
  for (let i = 0; i < many; i++) {
    const u = ((i * 5) % many) / (many - 1) - 0.5, // neighbours stand at different depths
      at = x + u * size * 0.58 + (r() - 0.5) * 4 * U,
      tall = size * (1.02 - Math.abs(u) * 0.35 + r() * 0.3)
    stem(dot, r, at, ground(at) + 3 * U, tall, u, i / (many - 1), lit, U)
  }
  for (let i = 0; i < 9; i++) {
    const at = x + (r() - 0.5) * size * 0.75
    tuft(t, W, H, r, at, ground(at) + 2, size * (0.08 + r() * 0.07), foot)
  }
}
