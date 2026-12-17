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

/* A pointed leaf from (x, y), `aim` away from straight down: widest a third of the way along, and light along its upper edge. */
function leaf(dot, x, y, long, aim, tone, U) {
  const [dx, dy] = [Math.sin(aim), Math.cos(aim)]
  for (let i = 0; i <= long; i += 0.5) {
    const u = i / long,
      half = 0.85 * U * Math.min(u / 0.3, (1 - u) / 0.7)
    for (let j = -half; j <= half; j += 0.5) {
      const up = (aim < 0 ? -j : j) * Math.abs(dx) // how far towards the sky this side of the leaf is
      dot(x + dx * i + dy * j, y + dy * i - dx * j, green(tone + (up > 0.3 ? 1.5 : up < -0.3 ? -1.5 : 0)))
    }
  }
}

/* A twig on one `side` of a stem, ending in a fan of leaves, with a smaller fan on the way. */
function spray(dot, r, x, y, side, lit, size, tone, U) {
  const out = size * (0.4 + r() * 1.1),
    rise = 0.5 + r() * 0.9,
    at = (f) => [x + side * out * f, y - out * (rise * f - 0.55 * f * f)]
  for (let f = 0; f <= 1; f += 0.5 / out) dot(...at(f), green(tone - 1))
  for (const [f, many] of [
    [0.45, 2],
    [0.75, 2],
    [1, 4],
  ])
    for (let l = 0; l < many; l++) {
      const aim = side * (1.05 - (l / (many - 1)) * 1.25) + (r() - 0.5) * 0.45 // from along the twig round to just past straight down
      leaf(dot, ...at(f), size * (0.6 + r() * 0.5), aim, tone + 2 + Math.sin(aim) * lit * 2 + r() * 2.5, U)
    }
}

/* One jointed stem of bamboo, with twigs at its upper joints. `near` is 0 at the back of the grove and 1 at the front, and `u` is
   where it stands across it. */
function stem(dot, r, x, foot, tall, u, near, lit, U) {
  const lean = u * 0.16 + (r() - 0.5) * 0.05,
    arch = u * 0.8 + (r() - 0.5) * 0.3,
    thick = (1 + near * 2.4) * U,
    tone = 2.5 + near * 6,
    at = (f) => [x + tall * (lean * f + arch * 0.5 * f ** 3), foot - tall * f * (1 - 0.12 * f ** 3 * Math.abs(arch) * 2)],
    joints = []
  for (let up = (3 + r() * 5) * U; up < tall; up += (8 + 7 * Math.sin((up / tall) * Math.PI)) * U) joints.push(Math.round(up)) // closest at both ends
  for (let up = 0; up <= tall; up++) {
    const f = up / tall,
      [a, b] = at(f),
      wide = Math.max(1, Math.round(thick * (1 - 0.75 * f ** 1.6))),
      joint = joints.includes(up) ? -4.5 : joints.includes(up - 1) ? 3 : 0 // a dark ring with a pale one above it
    for (let i = 0; i < wide; i++) {
      const across = wide === 1 ? 0.5 : (lit > 0 ? wide - 1 - i : i) / (wide - 1)
      dot(a + i - wide / 2, b, green(tone + joint + (across < 0.3 ? 3.5 : across < 0.7 ? 1 : -2)))
    }
  }
  const bare = 0.36 + r() * 0.2 // of its height, below the first twig
  let side = r() < 0.5 ? 1 : -1
  for (const up of joints) {
    const f = up / tall
    if (f < bare) continue
    side = -side
    spray(dot, r, ...at(f), side, lit, (11 - Math.abs(f - 0.65) * 10) * (0.65 + r() * 0.6) * U, tone, U)
    if (r() < 0.6) spray(dot, r, ...at(f), -side, lit, 7.5 * U, tone - 1, U)
  }
  for (const way of [1, -1]) spray(dot, r, ...at(1), way * (Math.sign(arch) || 1), lit, (way > 0 ? 8 : 5) * U, tone + 1, U)
}

/* A grove of bamboo round x, about `size` high, in a few loose clumps, with grass at its feet. `lit` is the side the sun is on. */
export function bamboo(t, W, H, r, x, ground, size, lit, U, foot) {
  const dot = pen(t, W, H),
    many = 11
  for (let i = 0; i < many; i++) {
    const near = i / (many - 1),
      clump = [-0.3, 0.12, 0.36, -0.08][i % 4],
      u = clump + (r() - 0.5) * 0.2,
      at = x + u * size * 0.72,
      root = ground(at) + (1 + near * 2) * U,
      tall = size * (1.12 - Math.abs(u) * 0.5 + (r() - 0.5) * 0.34)
    stem(dot, r, at, root, tall, u, near, lit, U)
    tuft(t, W, H, r, at, root, (7 + near * 5 + r() * 4) * U, foot)
  }
}
