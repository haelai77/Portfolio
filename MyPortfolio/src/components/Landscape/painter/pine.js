/* An old pine: a thick trunk that snakes upward from spreading roots, carrying a few broad, dense masses of needles.
   Everything is chosen by the random source `r`. `pens` gives colours: leaf(0 dark .. 1 light), bark(0 dark .. 1 light).
   `s` is the height in pixels and `fine` the thickness of the thinnest line. */

import { BARK, LEAF, clamp } from './materials.js'
import { noise } from './random.js'

const PI = Math.PI,
  lerp = (a, b, t) => a + (b - a) * t

/* A pen that draws nothing, for when only a tree's use of random numbers matters. */
const DRY = new Proxy({}, { get: () => () => {}, set: () => true })

/* A smooth path through points {x, y, w}, with `n` steps between each pair. */
function smooth(pts, n = 8) {
  const out = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[i],
      c = pts[i + 1],
      d = pts[Math.min(pts.length - 1, i + 2)]
    for (let k = 0; k < n; k++) {
      const t = k / n,
        f = (p) =>
          0.5 *
          (2 * b[p] +
            (c[p] - a[p]) * t +
            (2 * a[p] - 5 * b[p] + 4 * c[p] - d[p]) * t * t +
            (3 * b[p] - a[p] - 3 * c[p] + d[p]) * t ** 3)
      out.push({ x: f('x'), y: f('y'), w: lerp(b.w, c.w, t) })
    }
  }
  return [...out, pts.at(-1)]
}

/* The point beside step i of a path: u = -1 is the left edge, 1 the right. `l` and `r` let each side bulge on its own. */
function beside(path, i, u) {
  const p = path[i],
    a = path[Math.max(0, i - 1)],
    b = path[Math.min(path.length - 1, i + 1)],
    l = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const half = (p.w / 2) * u * ((u < 0 ? p.l : p.r) ?? 1)
  return [p.x - ((b.y - a.y) / l) * half, p.y + ((b.x - a.x) / l) * half]
}

/* Fill the part of a path lying between two sides, `grow` pixels wider all round. */
function ribbon(g, path, from, to, style, grow = 0) {
  const wide = grow ? path.map((p) => ({ ...p, w: p.w + grow * 2 })) : path
  g.fillStyle = style
  g.beginPath()
  wide.forEach((_, i) => g.lineTo(...beside(wide, i, from)))
  for (let i = wide.length - 1; i >= 0; i--) g.lineTo(...beside(wide, i, to))
  g.closePath()
  g.fill()
}

/* Paint limbs as one piece of wood: shared outline first, then bodies, so joins never show; then shade and flowing grain. */
function wood(g, r, limbs, pens, fine, shade) {
  for (const p of limbs) ribbon(g, p, -1, 1, pens.bark(0.03), fine * 0.8)
  for (const p of limbs) ribbon(g, p, -1, 1, pens.bark(p[0].w > 3 * fine ? 0.55 : 0.2))
  for (const p of limbs) {
    if (p[0].w < 3 * fine) continue
    const down = p.shade ? p.shade * shade : p.at(-1).y > p[0].y ? -1 : 1
    ribbon(g, p, shade * down * -0.1, shade * down, pens.bark(0.34))
    ribbon(g, p, shade * down * 0.35, shade * down, pens.bark(0.1))
    for (let k = 0, many = (p[0].w / fine) * 2.2; k < many; k++) {
      const start = (r() * p.length * 0.9) | 0,
        end = Math.min(p.length - 1, (start + 3 + r() * 9) | 0),
        u = r() * 1.7 - 0.85,
        sway = r() * 9
      if (p[start].w < 3.5 * fine) continue
      g.strokeStyle = pens.bark(u * shade * down > 0.3 ? r() * 0.4 : r() < 0.55 ? 0.05 + r() * 0.2 : 0.72 + r() * 0.28)
      g.lineWidth = fine * (0.45 + r() * 0.45)
      g.beginPath()
      for (let i = start; i <= end; i++) g.lineTo(...beside(p, i, u + Math.sin(i * 0.8 + sway) * 0.13))
      g.stroke()
    }
  }
}

/* A spray of needles. `aim` is the way its middle points. */
function tuft(g, r, x, y, q, pens, light, fine, aim = -PI / 2) {
  g.strokeStyle = pens.leaf(clamp(light + (r() - 0.5) * 0.12, 0, 1))
  g.lineWidth = fine * (0.7 + r() * 0.4)
  g.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = aim + ((i + r()) / 6 - 0.5) * 2.5,
      long = q * (0.7 + r() * 0.5)
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * long, y + Math.sin(a) * long * 0.85)
  }
  g.stroke()
}

/* A mass of needles: many uneven lumps, each lit on its crown and black in the hollows between, ragged all round. */
function mass(g, r, { x, y, w, h, up }, q, pens, fine, sunny = 1) {
  const many = clamp(Math.round((w / q) * 0.62), 4, 14),
    lumps = Array.from({ length: many }, () => {
      const u = r() + r() - 1,
        v = r()
      return {
        x: x + u * w * 0.5,
        y: y - h * (0.12 + v * 0.72 * (1 - u * u * 0.75)),
        rx: w * (0.1 + r() * 0.1),
        ry: h * (0.16 + r() * 0.14),
        glow: (r() - 0.5) * 0.22,
      }
    }).sort((a, b) => a.y - b.y)
  if (g === DRY)
    return r.skip(
      lumps.length +
        lumps.reduce((n, l) => n + 18 * Math.floor(Math.min(90, (l.rx * l.ry * PI) / (q * q * 0.26))), 0) +
        51 * Math.ceil((w / q) * 0.16),
    ) // as many numbers as the painting below uses
  for (const l of lumps)
    if (r() < 0.86) {
      g.fillStyle = pens.leaf(0.05)
      g.beginPath()
      g.ellipse(l.x, l.y + l.ry * 0.15, l.rx * 0.9, l.ry * 0.75, 0, 0, 7)
      g.fill()
    }
  for (const l of lumps) {
    const list = Array.from({ length: Math.min(90, (l.rx * l.ry * PI) / (q * q * 0.26)) }, () => {
      const a = r() * PI * 2,
        d = Math.sqrt(r()) * 1.08,
        v = Math.sin(a) * d
      return { u: Math.cos(a) * d, v: v > 0 ? v * 0.7 : v }
    }).sort((a, b) => b.v - a.v)
    for (const { u, v } of list)
      tuft(
        g,
        r,
        l.x + u * l.rx,
        l.y + v * l.ry,
        q * (0.75 + r() * 0.5),
        pens,
        clamp(
          0.27 + l.glow - v * 0.42 + ((l.x - x) / w) * sunny * 0.34 + (up - 0.7) * 0.16 + (r() - 0.5) * 0.16,
          0.02,
          0.95,
        ),
        fine,
        -PI / 2 + u * (v > 0.2 ? 1.9 : 1.2),
      )
  }
  /* Loose sprays hang under the edge on thin twigs. */
  for (let i = 0; i < (w / q) * 0.16; i++) {
    const px = x + (r() - 0.5) * w * 0.95,
      drop = q * (0.3 + r() * 0.7),
      ex = px + (r() - 0.5) * q * 2,
      ey = y + drop
    g.strokeStyle = pens.bark(0.12)
    g.lineWidth = fine * 0.9
    g.beginPath()
    g.moveTo(px, y - h * 0.2)
    g.quadraticCurveTo(px, ey, ex, ey)
    g.stroke()
    for (let k = 0; k < 3; k++) tuft(g, r, ex + (r() - 0.5) * q * 1.6, ey, q * 0.7, pens, 0.1 + r() * 0.3, fine)
  }
}

/* Ways an old pine grows. Masses: [height, how far toward the long side, width]. Most overlap into one sloping canopy;
   at least one hangs apart on a limb of its own, with sky between. */
const HABITS = {
  snaking: {
    lean: -0.1,
    tall: 0.84,
    masses: [
      [1, -0.1, 0.42],
      [0.88, 0.12, 0.48],
      [0.87, -0.32, 0.4],
      [0.74, 0.36, 0.48],
      [0.75, -0.02, 0.44],
      [0.62, 0.64, 0.42],
      [0.4, -0.46, 0.58],
    ],
  },
  layered: {
    lean: 0.08,
    tall: 0.92,
    masses: [
      [1.06, 0, 0.38],
      [0.93, 0.18, 0.46],
      [0.86, -0.2, 0.44],
      [0.7, 0.34, 0.5],
      [0.6, -0.4, 0.5],
      [0.42, 0.5, 0.42],
    ],
  },
  windswept: {
    lean: 0.5,
    tall: 0.7,
    masses: [
      [0.86, -0.05, 0.46],
      [0.78, 0.2, 0.48],
      [0.68, 0.46, 0.48],
      [0.68, -0.22, 0.36],
      [0.54, 0.62, 0.42],
      [0.44, -0.34, 0.36],
    ],
  },
  reaching: {
    lean: 0.22,
    tall: 0.78,
    masses: [
      [0.95, -0.05, 0.44],
      [0.84, 0.18, 0.46],
      [0.82, -0.28, 0.42],
      [0.68, -0.48, 0.4],
      [0.46, 0.5, 0.54],
      [0.56, 0.34, 0.4],
    ],
  },
}

/* Plan a small trunk: a few soft bends. */
function sapling(r, x, y, s, lean, tall) {
  let side = r() < 0.5 ? -1 : 1
  return smooth(
    Array.from({ length: 5 }, (_, i) => {
      const t = i / 4,
        swing = i && i < 4 ? side * s * (0.075 + r() * 0.06) * (1.2 - t * 0.75) : 0
      side = -side
      return { x: x + lean * s * 0.6 * t + swing, y: y - s * tall * t, w: s * 0.11 * (1 - t * 0.78) }
    }),
    4,
  )
}

/* Plan an old trunk: nearly straight stretches that meet in hard elbows, long and leaning at first, shorter and thinner
   above. Each elbow swells on its outer side, and the base widens a little, more to one side (only where it stands upright,
   or it would balloon sideways); the roots give the foot its spread. */
function spine(r, n, x, y, s, lean, tall) {
  const w0 = s * (0.125 + r() * 0.025),
    side = r() < 0.5 ? -1 : 1,
    turn = r() < 0.5 ? -1 : 1,
    legs = [
      [side * 0.15, 0.3],
      [side * -0.02, 0.13],
      [turn * 0.15, 0.1],
      [turn * 0.01, 0.13],
      [-turn * 0.15, 0.12],
      [turn * 0.05, 0.16],
    ].map(([dx, dy]) => [dx * (0.8 + r() * 0.45), dy * (0.8 + r() * 0.4)]),
    high = legs.reduce((v, l) => v + l[1], 0),
    drift = lean * 0.6 - legs.reduce((v, l) => v + l[0], 0)
  const pts = [
    { x, y: y + w0 * 0.6, w: w0 * 1.15 },
    { x, y: y - w0 * 0.1, w: w0 * 1.15 },
  ]
  let cx = 0,
    up = 0
  legs.forEach(([dx, dy], k) => {
    const nx = cx + dx + (drift * dy) / high,
      nu = up + dy / high
    for (const t of k ? [0.1, 0.5, 0.9] : [0.3, 0.6, 0.93]) {
      const h = lerp(up, nu, t)
      pts.push({
        x: x + s * (lerp(cx, nx, t) + (r() - 0.5) * 0.012),
        y: y - s * tall * h,
        w: w0 * (1.04 - h * 0.7 - k * 0.02),
      })
    }
    cx = nx
    up = nu
  })
  const path = smooth(pts, 6),
    long = legs[0][0] < 0 ? 1 : 0,
    id = r() * 90
  path.forEach((p, i) => {
    const a = path[Math.max(0, i - 5)],
      b = path[Math.min(path.length - 1, i + 5)],
      bend =
        clamp(
          ((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x)) /
            (Math.hypot(p.x - a.x, p.y - a.y) * Math.hypot(b.x - p.x, b.y - p.y) || 1),
          -1,
          1,
        ) * clamp((y - p.y) / (w0 * 2.4) - 0.3, 0, 1),
      upright = Math.abs(b.y - a.y) / (Math.hypot(b.x - a.x, b.y - a.y) || 1),
      foot = clamp(1 - (y - p.y) / (w0 * 2.1), 0, 1) ** 2 * upright ** 4
    const lump = (k) => 0.85 + 0.3 * n(i * 0.2 + id, k, 1) + 0.6 * clamp(n(i * 0.5 + id, k + 5, 2) - 0.56, 0, 1) // a gently uneven outline
    p.l = lump(1) + 0.6 * Math.max(0, bend) + foot * (long ? 0.4 : 0.2)
    p.r = lump(2) + 0.6 * Math.max(0, -bend) + foot * (long ? 0.2 : 0.4)
  })
  return Object.assign(path, { w0 })
}

/* Root bases for an old pine on bare rock, drawn by hand, in units of the trunk's half-width at the ledge: x out to the right,
   y down. Points above the ledge (y < 0) are placed from the trunk's foot; the rest lie y below the rock's own surface
   wherever they are, so a root drapes over the real bumps of the rock and down its face. Each root is a list of points [x, y, width], back to
   front. They leave the trunk low, where it flares into them, run out as broad buttresses over the top and down the face,
   and taper only a little, so each ends blunt where it goes into the rock; one short one comes towards the viewer.
   `plant` picks one design per tree. */
const ROOT_DESIGNS = [
  [
    [[-0.5, -0.6, 0.84], [-0.95, -0.2, 0.78], [-1.6, 0.15, 0.66], [-2.3, 0.3, 0.56], [-2.7, 0.6, 0.48], [-2.9, 0.95, 0.42], [-3.0, 1.25, 0.4]],
    [[0.5, -0.6, 0.84], [0.95, -0.2, 0.76], [1.5, 0.15, 0.64], [1.95, 0.4, 0.54], [2.2, 0.8, 0.46], [2.3, 1.15, 0.4]],
    [[-0.15, -0.5, 0.7], [-0.4, 0.15, 0.62], [-0.7, 0.55, 0.5], [-0.85, 0.9, 0.4]],
  ],
  [
    [[-0.5, -0.6, 0.86], [-1.0, -0.15, 0.8], [-1.9, 0.12, 0.68], [-2.8, 0.25, 0.58], [-3.3, 0.55, 0.5], [-3.5, 0.95, 0.42], [-3.6, 1.25, 0.4]],
    [[0.5, -0.6, 0.82], [0.9, -0.15, 0.74], [1.3, 0.3, 0.62], [1.55, 0.75, 0.5], [1.7, 1.1, 0.42], [1.75, 1.35, 0.38]],
    [[-0.2, -0.5, 0.68], [-0.55, 0.18, 0.6], [-0.85, 0.6, 0.48], [-1.0, 0.9, 0.38]],
  ],
  [
    [[-0.5, -0.6, 0.82], [-0.9, -0.15, 0.74], [-1.45, 0.2, 0.62], [-2.1, 0.4, 0.52], [-2.45, 0.8, 0.44], [-2.6, 1.15, 0.38]],
    [[0.5, -0.6, 0.86], [1.0, -0.15, 0.8], [1.8, 0.15, 0.68], [2.6, 0.28, 0.58], [3.1, 0.6, 0.5], [3.35, 1.0, 0.42], [3.45, 1.3, 0.4]],
    [[0.2, -0.5, 0.68], [0.45, 0.18, 0.6], [0.7, 0.6, 0.48], [0.82, 0.9, 0.38]],
  ],
]

/* Paint a tree's root base, in layer pixels, for `grip` in land.js to lay over the rock once the tree is in: under the trunk
   at `x`, of foot width `w0`, on the rock whose top is `ground`, design and mirror picked by `pick` and `flip`, stretched by
   `sx`, `sy`. Each root lies on the rock's own surface and, going down the face, is drawn into the nearest crack. It is
   shaded as a round limb lit from the sun's side `sun`, as the trunk is, with long grooves running along it as `timber`
   paints them on the trunk (see `groove`); its tones ease out of the painted trunk where it grows from it and, further out, towards the light of the
   rock under it. Only its underside is darkened, where it presses on the rock. The gaps between neighbouring roots near the
   trunk are webbed with bark, and nothing is left hanging: under every root pixel there is rock or bark within a pixel, a
   short gap being filled and a root over a long one cut. Returns { paint: [x, y, material], soil: small moss pockets where
   some tips go in, shade: [x, y, how much] for the rock under the roots }. */
function plant(patch, { x, w0, flip, sx, sy, pick }, ground, rock, sun) {
  const read = (X, Y) => {
      const a = X - patch.x,
        b = Y - patch.y
      return a < 0 || b < 0 || a >= patch.w || b >= patch.h ? -1 : patch.t[b * patch.w + a]
    },
    clear = (X, Y) => {
      const a = X - patch.x,
        b = Y - patch.y
      if (a >= 0 && b >= 0 && a < patch.w && b < patch.h) patch.t[b * patch.w + a] = 0
    },
    isBark = (v) => v >= BARK && v < BARK + 16,
    gy = Math.round(ground(x)),
    felt = new Map(),
    /* The rock as `feel` in land.js reads it at (X, Y), remembered, since the same pixels are asked about many times. */
    feel = (X, Y) => {
      const k = X * 65536 + Y
      if (!felt.has(k)) felt.set(k, rock(X, Y))
      return felt.get(k)
    },
    /* Whether there is rock at (X, Y). */
    stone = (X, Y) => (rock ? feel(X, Y).dark >= 0 : Y >= ground(X))
  // match the foot to the trunk as painted: the run of bark across x a little above the ledge, if there is one
  let h = w0 / 2,
    [l, r] = [x, x]
  const Yt = Math.round(gy - h * 0.6)
  while (isBark(read(Math.round(l) - 1, Yt))) l--
  while (isBark(read(Math.round(r) + 1, Yt))) r++
  if (r - l > w0 * 0.6) [h, x] = [(r - l + 1) / 2, (l + r) / 2]
  const surface = (X) => gy + clamp([-2, -1, 0, 1, 2].reduce((a, d) => a + ground(X + d * h * 0.12), 0) / 5 - gy, -0.6 * h, 2.5 * h), // the rock's top under X, smoothed and kept near the trunk's foot
    /* Whether a root at (X, Y), `w` wide, would be off the rock: none at its middle or just under it, or the page has taken over. */
    off = (X, Y, w) => {
      if (!rock) return false
      const f = feel(Math.round(X), Math.round(Y))
      return (f.dark < 0 && f.around < 0) || f.fade > 0.95 || (!stone(Math.round(X), Math.round(Y)) && !stone(Math.round(X), Math.round(Y + w / 2 + 1)))
    },
    /* The darkest line in the rock within `reach` pixels of X at height Y: a crack for a root to go into. */
    crack = (X, Y, reach) => {
      if (!rock) return X
      let best = X,
        score = -1
      for (let d = -reach; d <= reach; d++) {
        const f = feel(X + d, Y),
          v = f.low + f.streak * 2 - Math.abs(d) / reach * 0.15
        if (f.dark >= 0 && v > score) [best, score] = [X + d, v]
      }
      return best
    }
  // a local canvas of the roots: the material, and which root each pixel is
  const X0 = Math.floor(x - 4.6 * h * sx),
    Y0 = Math.floor(gy - 1.4 * h * sy),
    bw = Math.ceil(9.2 * h * sx),
    bh = Math.ceil(5.4 * h * sy),
    mat = new Uint8Array(bw * bh),
    who = new Int8Array(bw * bh).fill(-1),
    at = (X, Y) => (X < X0 || Y < Y0 || X >= X0 + bw || Y >= Y0 + bh ? -1 : (Y - Y0) * bw + X - X0),
    light = [0.5 * sun, -0.62, 0.6].map((v) => v / Math.hypot(0.5, 0.62, 0.6)),
    soil = [],
    crackLine = [],
    sums = new Map(),
    cols = new Map()
  // the trunk's own painted bark just above its foot, row by row: the mean tone at each offset from its middle, which is the
  // trunk's light and shade rather than its grain, for the roots to match; and, over the lowest few rows, the mean tone of
  // each column, which keeps its grooves, so the roots can carry them on where they leave it
  // the slant of the trunk's grain at its foot, in pixels across per pixel up: the shift at which its rows of bark best match
  // the rows four pixels above them
  let twist = 0
  for (let best = Infinity, s = -4; s <= 4; s++) {
    let [t, n] = [0, 0]
    for (let k = 0; k < h * 3; k++)
      for (let X = Math.round(x - h * 0.6); X <= x + h * 0.6; X++) {
        const [a, b] = [read(X, Yt - k), read(X + s, Yt - k - 4)]
        if (isBark(a) && isBark(b)) [t, n] = [t + Math.abs(a - b), n + 1]
      }
    if (n > 20 && t / n < best) [best, twist] = [t / n, s / 4]
  }
  const trunkTones = [] // every tone of the trunk's bark over its lowest few widths, for the roots to share its range
  for (let k = 0; k < h * 4; k++) {
    const Y = Yt - k
    let [a, b] = [Math.round(x), Math.round(x)]
    if (!isBark(read(a, Y))) break
    while (isBark(read(a - 1, Y))) a--
    while (isBark(read(b + 1, Y))) b++
    if (b - a < h) break
    const c = (a + b) / 2
    for (let X = a; X <= b; X++) {
      trunkTones.push((read(X, Y) - BARK) / 15)
      const s = sums.get(Math.round(X - c)) ?? [0, 0]
      sums.set(Math.round(X - c), [s[0] + read(X, Y) - BARK, s[1] + 1])
      if (k < 6) {
        const C = Math.round(X - twist * k), // the column its groove reaches at the foot's row, following the grain's slant down
          t = cols.get(C) ?? [0, 0]
        cols.set(C, [t[0] + read(X, Y) - BARK, t[1] + 1])
      }
    }
  }
  trunkTones.sort((a, b) => a - b)
  /* The tone that fraction `f` of the trunk's bark is darker than. */
  const range = (f) => (trunkTones.length ? trunkTones[Math.min(trunkTones.length - 1, Math.floor(f * trunkTones.length))] : 0.4)
  /* The fraction of the trunk's bark darker than tone `t`: the inverse of `range`, so a trunk tone becomes a place in its bands. */
  const rank = (t) => (trunkTones.length ? trunkTones.filter((v) => v < t).length / trunkTones.length : 0.5)
  const mean = [...sums.values()].reduce((m, [s, n]) => [m[0] + s, m[1] + n], [0, 0]),
    M = mean[1] ? mean[0] / mean[1] / 15 : 0.4,
    halfT = Math.max(1, ...[...sums.keys()].map(Math.abs)),
    /* The trunk's light and shade, 0..1, at `s` across it, from -1 at its shadow edge to 1 at its lit edge, kept a little in
       from the outline and averaged over three columns. */
    profile = (s) => {
      if (!sums.size) return M
      const d = Math.round(clamp(s, -1, 1) * sun * halfT * 0.85)
      let [t, n] = [0, 0]
      for (const k of [d - 1, d, d + 1]) {
        const v = sums.get(k)
        if (v) [t, n] = [t + v[0], n + v[1]]
      }
      return n ? t / n / 15 : M
    },
    [lo, hi] = cols.size ? [Math.min(...cols.keys()), Math.max(...cols.keys())] : [0, 0],
    /* The tone of the trunk's column X at its foot, reflected back in when X is past its sides. */
    column = (X) => {
      const span = Math.max(1, hi - lo),
        w = (((Math.round(X) - lo) % (2 * span)) + 2 * span) % (2 * span),
        v = cols.get(lo + (w <= span ? w : 2 * span - w))
      return v ? v[0] / v[1] / 15 : M
    },
    /* The trunk's grooves at its foot, as a change of tone about 0 at column X: its tone less that of the columns round it. */
    fluting = (X) => {
      if (cols.size < 6) return groove(X - x, 0, 7)
      let t = 0
      for (let d = -3; d <= 3; d++) t += column(X + d)
      return column(X) - t / 7
    },
    /* Shadowed bark for the web between roots and under them, at (X, Y), its grooves running straight on down. */
    web = (X, Y) => BARK + clamp(Math.round((M - 0.08 + groove(X - x, Y - Yt, 7)) * 15), 0, 15),
    /* The bark's large shapes on a root, as `broad` in `timber` paints them on the trunk, `a` pixels round from its middle and
       `b` along it: long dark grooves that wander slowly as they run along the root, each with a lit lip beside it, over broad
       calm bands of tone. A change of tone about 0, smooth from pixel to pixel so the root reads as one piece of wood. */
    groove = (a, b, id) => {
      const wob = (soft(b / 26, id * 5.3 + 1) - 0.5) * 1.4,
        c = Math.abs(soft(a / 3.3 + wob + id * 7.1, b / 40 + id * 3) - 0.5),
        bands = (soft(a / 6 + id * 2.3, b / 70 + 9) - 0.5) * 0.14
      if (c < 0.035) return bands - 0.42 // the deepest core of a split, near black
      if (c < 0.07) return bands - 0.26 // a dark split
      if (c < 0.13) return bands + 0.09 // its lit lip
      return bands
    },
    /* How light the rock is round (X, Y), averaged over a few pixels so its own texture doesn't speckle the root lying on it. */
    glow = (X, Y) => {
      let s = 0,
        n = 0
      for (const dx of [-4, 0, 4])
        for (const dy of [-4, 0, 4]) {
          const f = feel(X + dx, Y + dy)
          if (f.low >= 0) [s, n] = [s + f.low, n + 1]
        }
      return n ? s / n : -1
    }

  /* Each root: a path through its points, a little bent at random so no two trees match, laid on the rock and then filled
     pixel by pixel with its distance across (u, -1 to 1) and along. */
  ROOT_DESIGNS[pick].forEach((pts, id) => {
    const drawn = smooth(
      pts.map(([u, v, w], i) => ({ x: u + (hash(id, i + pick * 7) - 0.5) * 0.18 * (i > 0), y: v + (hash(i, id + 3) - 0.5) * 0.1 * (i > 1), w })),
      6,
    )
    let path = drawn.map(({ x: u, y: v, w }) => {
      const X = x + flip * u * h * sx * 0.75
      const wide = Math.max(2, w * h * sx * 0.85)
      return { x: X, y: v < 0 ? gy + v * h * sy : Math.max(gy + v * h * sy, surface(X) + wide * 0.35 + v * h * sy), w: wide, v } // it lies on the rock's face, not along its skyline
    })
    // down the face, ease it sideways into the nearest crack, and more so towards the tip
    const tip = path.at(-1),
      into = crack(Math.round(tip.x), Math.round(tip.y), Math.round(h * 0.3))
    path.forEach((p) => (p.x += (into - tip.x) * clamp((p.v - 0.4) / 1.1, 0, 1)))
    // cut short where it would leave the rock, and narrow what is left a little, so it still ends blunt
    const end = path.findIndex((p) => p.v > 0.15 && (off(p.x, p.y, p.w) || ground(p.x) - gy > 2.5 * h)) // or would bridge a gap in it
    if (end >= 0) {
      if (end < path.length * 0.35) return
      path = path.slice(0, end).map((p, i, a) => ({ ...p, w: Math.max(2, path[0].w * 0.45, p.w * Math.min(1, (a.length - i) / 8 + 0.6)) }))
    }
    const last = path.at(-1),
      prev = path.at(-3) ?? path[0],
      run = Math.hypot(last.x - prev.x, last.y - prev.y) || 1
    for (let k = 0; k < h * 0.3; k++) // the crack it goes into runs on a little past its tip
      crackLine.push([Math.round(last.x + ((last.x - prev.x) / run) * k), Math.round(last.y + ((last.y - prev.y) / run) * k), k < h * 0.15 ? 5 : 3])
    if (last.v > 0.8 && hash(last.x, id) < 0.4) soil.push({ x: last.x, y: last.y + 1, w: h * 0.25 }) // now and then moss where it goes in
    const lens = [0]
    for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y))
    const out0 = lens[Math.max(0, path.findIndex((q) => q.v >= 0))], // how far along it leaves the trunk
      inner60 = (along) => along - out0 < (lens.at(-1) - out0) * 0.6, // within the inner 60% of its length out of the trunk
      total = lens.at(-1),
      point = path.at(-1).w * 1.6 // its last stretch narrows to a point where it goes into the rock
    path.forEach((p, i) => (p.w *= 0.22 + 0.78 * Math.sqrt(clamp((total - lens[i]) / point, 0, 1))))
    // its edges may not jump: from one point to the next, each side moves in or out by at most a pixel per pixel along it
    for (const order of [path, [...path].reverse()])
      for (let i = 1; i < order.length; i++)
        order[i].w = Math.min(order[i].w, order[i - 1].w + 2 * Math.hypot(order[i].x - order[i - 1].x, order[i].y - order[i - 1].y))
    const pad = Math.max(...path.map((p) => p.w)),
      xs = path.map((p) => p.x),
      ys = path.map((p) => p.y)
    /* Where pixel (X, Y) lies on the root, if it does: across (u), along, the way the root runs there, and its segment i, t. */
    const where = (X, Y) => {
      let best = null
      for (let i = 0; i + 1 < path.length; i++) {
        const a = path[i],
          b = path[i + 1],
          dx = b.x - a.x,
          dy = b.y - a.y,
          l2 = dx * dx + dy * dy || 1,
          t = clamp(((X - a.x) * dx + (Y - a.y) * dy) / l2, 0, 1),
          px = a.x + dx * t - X,
          py = a.y + dy * t - Y,
          half = lerp(a.w, b.w, t) / 2,
          d = Math.hypot(px, py)
        if (d <= half && (!best || d / half < Math.abs(best.u))) {
          const l = Math.sqrt(l2)
          best = { u: (px * dy - py * dx) / l / half, along: lens[i] + t * l, tx: dx / l, ty: dy / l, half, i, t }
        }
      }
      return best
    }
    const [darkest, flank] = [range(0.03), range(0.15)], // the trunk's own bark tones
      bands = [0.06, 0.25, 0.5, 0.75, 0.92].map(range) // its five bands of tone, darkest to lightest
    // where the root leaves the trunk, and the trunk's grooves there
    const head0 = path[Math.min(2, path.length - 1)],
      seams = []
    for (let X = Math.round(head0.x - head0.w * 0.5); X <= head0.x + head0.w * 0.5; X++)
      if (cols.has(X) && fluting(X) < fluting(X - 1) && fluting(X) <= fluting(X + 1)) seams.push(X)
    const
      // the trunk's grooves where it leaves, as places across it: two or three, a few pixels apart, carried on along it as lines
      furrows = [
        ...new Set(
          seams
            .sort((a, b) => fluting(a) - fluting(b))
            .map((X) => where(X + 0.5, head0.y + 0.5)?.u)
            .filter((u) => u !== undefined && Math.abs(u) < 0.85),
        ),
      ]
        .filter((u, i, a) => a.slice(0, i).every((w) => Math.abs(w - u) * head0.w * 0.5 > 3))
        .slice(0, 3),
      lines = furrows.length >= 2 ? furrows : [-0.35, 0.35],
      // as many strands as it is wide: two or three from 8 pixels, two from 5, below that one, with a crease off its middle
      seamsFor = head0.w >= 8 ? lines.slice(0, 2) : head0.w >= 5 ? lines.slice(0, 1) : [Math.sign(lines[0] || 1) * Math.max(0.3, Math.abs(lines[0]))],
      // the light of the rock under each point of its middle line, eased along it, so the rock's own texture doesn't speckle it
      under = path.map((p) => (rock ? glow(Math.round(p.x), Math.round(p.y)) : -1)),
      calm = under.map((v, i) => {
        const near = under.slice(Math.max(0, i - 3), i + 4).filter((w) => w >= 0)
        return v < 0 || !near.length ? -1 : near.reduce((a, w) => a + w, 0) / near.length
      })
    const cells = [],
      base = new Map(),
      twine = new Map(),
      head = path[Math.min(2, path.length - 1)],
      facing = head.y > path[0].y ? -1 : 1 // going down from the trunk, its `across` runs against the screen's x
    for (let Y = Math.floor(Math.min(...ys) - pad); Y <= Math.max(...ys) + pad; Y++)
      for (let X = Math.floor(Math.min(...xs) - pad); X <= Math.max(...xs) + pad; X++) {
        const o = at(X, Y),
          p = o < 0 ? null : where(X + 0.5, Y + 0.5)
        if (!p) continue
        const trunk = isBark(read(X, Y)),
          high = (gy - h * 0.35 - Y) / (h * 0.7) // 0 at the trunk's foot, 1 well up it
        const over = Math.ceil(gy - h * 0.7 - Y) // rows above the line where a root may leave the trunk's side
        if (high > 0.5 && !trunk && !(over <= 2 && [1, 2, 3].slice(0, 3 - over).some((d) => isBark(read(X - d, Y)) || isBark(read(X + d, Y)))))
          continue // up there a root only flares out of the trunk, never past its side, but for a small fillet so its edge doesn't step
        // the round form, shaded as the trunk's is: a cylinder lit from the sun's side and above, darkest along its shadow edge
        const nx = -p.ty * p.u,
          ny = p.tx * p.u,
          nz = Math.sqrt(Math.max(0, 1 - p.u * p.u)),
          lat = nx * light[0] + ny * light[1],
          side = clamp(lat * 3, -1, 1),
          form = 0.3 + lat * 0.42 + 0.18 * nz - clamp((-side - 0.6) * 0.6, 0, 0.18) - clamp((p.along - total + h * 0.6) / (h * 0.6), 0, 1) * 0.1,
          body = Math.max(form, 0.15 + form * 0.25)
        // where it leaves the trunk it is a strand of the trunk peeled off: the trunk's own light and shade across it and its
        // grooves carried on from the columns it leaves at; over the first 40% of its length that eases into its own shading
        // the trunk's grain carries on its slant into the root where it leaves, easing into the root's own run further out
        const spin = twist * p.along * (1 - 0.5 * clamp(p.along / total, 0, 1)),
          across = Math.asin(clamp(p.u, -1, 1)) * p.half,
          drift = (soft(p.along / 30, id * 4.1 + 2) - 0.5) * 2.4 * clamp(p.along / (h * 0.8), 0, 1),
          // where across the trunk this line of it leaves, -1 at the trunk's shadow edge to 1 at its lit edge
          leaves = clamp(((path[0].x + across * facing - x) / (halfT * 0.85)) * sun, -1, 1),
          // the trunk's grooves carried on into it, smoothly along it, no deeper than a tone below its body, and gone by about
          // 40% of its length
          gcol = path[0].x + across * facing + spin + drift,
          strand = profile(leaves) + Math.max(fluting(gcol), -1 / 15) * clamp(1 - p.along / total / 0.4, 0, 1),
          q = clamp(p.along / (total * 0.4), 0, 1)
        // further out it is a ribbon: a broad, calm, pale top plane and darker side planes, the split between them following
        // the root's contour as it turns; `up` is 1 on its upper edge and -1 on its lower, or on its lit and shaded sides
        // where it runs straight down
        // lit as the trunk is: the normal of its cross-section, turned to its spine and tilted up so its top faces the sky,
        // against the trunk's own light; darker near the crotch where it leaves the trunk, and with the trunk's own grooves
        // carried on along it, and a touch of the light of the rock it lies on
        /* The light on a cylinder at `v` across it, -1 to 1, its normal turned to the spine and tilted up to the sky. */
        const shine = (v) => {
            const nz0 = Math.sqrt(Math.max(0, 1 - v * v)),
              n3 = [-p.ty * v, p.tx * v - 0.45 * nz0, nz0]
            return clamp((n3[0] * light[0] + n3[1] * light[1] + n3[2] * light[2]) / (Math.hypot(...n3) || 1), 0, 1)
          },
          frac0 = clamp((p.along - out0) / Math.max(1, total - out0), 0, 1),
          // it is a bundle of two or three strands, as the trunk is: the creases between them leave the trunk's own creases at
          // the flare, drift slowly across it, and slide out to its edge one by one, so its last quarter is a single strand
          creases = seamsFor
            .map((u0, k) => {
              const ends = seamsFor.length > 1 && k === 0 ? 0.4 + hash(id, pick) * 0.2 : 0.75, // where this crease runs out, unevenly
                slide = clamp((frac0 - (ends - 0.2)) / 0.2, 0, 1),
                wander = ((soft(p.along / 12, k * 5 + id + 2) - 0.5) * 2) / Math.max(2, p.half) // a pixel either way
              return frac0 >= ends ? null : lerp(u0 * lerp(1, 0.6, frac0) + (soft(p.along / 45, k * 3 + id) - 0.5) * 0.2 + wander, Math.sign(u0 || 1) * 1.1, slide * slide)
            })
            .filter((c) => c !== null && Math.abs(c) < 1)
            .sort((a, b) => a - b),
          lo = Math.max(-1, ...creases.filter((c) => c <= p.u)),
          hi = Math.min(1, ...creases.filter((c) => c > p.u)),
          sub = clamp((p.u - (lo + hi) / 2) / Math.max(0.05, (hi - lo) / 2), -1, 1), // across its own strand, -1 to 1
          lit = shine(sub),
          crease = Math.min(...creases.map((c) => Math.abs(p.u - c) * p.half)) < (frac0 < 0.15 ? 1 : 0.55), // 2 px wide at the flare, 1 further out
          rim = (1 - Math.abs(p.u)) * p.half < 1 && shine(Math.sign(p.u)) < 0.3, // its outermost pixel on its shadow side
          near = clamp((p.along - out0) / 10, 0, 1),
          [c0, c1] = [calm[p.i], calm[p.i + 1]],
          low = c0 < 0 ? c1 : c1 < 0 ? c0 : lerp(c0, c1, p.t),
          away = clamp((Math.abs(X - x) - h) / h, 0, 1) * clamp((Y - gy + h * 0.3) / h, 0, 1),
          // which way its side faces: towards the crotch under the trunk (the other roots) or out, and up or down
          out = [-p.ty * Math.sign(p.u), p.tx * Math.sign(p.u)],
          mid = [X + 0.5 - out[0] * Math.abs(p.u) * p.half, Y + 0.5 - out[1] * Math.abs(p.u) * p.half],
          toward = [x - mid[0], gy + h * 0.4 - mid[1]],
          inward = (out[0] * toward[0] + out[1] * toward[1]) / (Math.hypot(...toward) || 1),
          lu = Math.sign(-p.ty * light[0] + p.tx * light[1]) || 1,
          up = p.u * clamp(clamp(-p.tx * 3, -1, 1) + lu * clamp(1 - Math.abs(p.tx) * 3, 0, 1), -1, 1),
          frac = clamp((p.along - out0) / Math.max(1, total - out0), 0, 1), // how far out from the trunk, 0 to 1
          shut = inward > 0.15 ? 0.6 + 0.4 * near * near * (3 - 2 * near) : 1, // shut in from the sky only on its crotch side
          // the big light first: the trunk's own split of light and shadow across its width, carried on from where the root
          // leaves it, easing further out towards the root's own turn to the sun, though the trunk's split stays the stronger
          go = clamp(frac0 / 0.8, 0, 1),
          large = lerp(clamp(0.5 + (rank(profile(leaves)) - 0.5) * 1.35, 0, 1), shine(p.u), 0.3 * go * go * (3 - 2 * go)) * shut - 0.15 * clamp(1 - frac0 / 0.3, 0, 1),
          // then each strand's own round form, a band at most either way about it
          dim = clamp((0.5 - large) / 0.25, 0, 1), // how far into the trunk's shadow it lies
          // in shadow its round form is kept by half a band more on the crown of each strand, the side that sees the sky
          value = large + (lit - 0.5) * 0.42 + dim * 0.15 * Math.max(0, 1 - Math.abs(sub)) * (up >= 0 ? 1 : 0.5) + (low >= 0 ? (0.35 - low) * 0.2 * away : 0)
        cells.push({ o, X, Y, p, trunk, body, q: q * q * (3 - 2 * q), inward, up, frac, sub, crease, rim, large, dim })
        base.set(o, value)
        twine.set(o, strand)
      }
    /* Soften the speckle: each pixel's tone becomes a weighted mean of its own and its neighbours' on this root (4 at the
       middle, 2 at the sides, 1 at the corners), the neighbours along the root counting more than those across it, so its
       grooves stay lines. The darks where it rests and its long grooves go on after. */
    for (const c of cells) {
      let [t, n] = [0, 0]
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const v = base.get(at(c.X + dx, c.Y + dy))
          if (v === undefined) continue
          const k = dx && dy ? 1 : dx || dy ? 2 : 4,
            run = dx || dy ? 0.5 + Math.abs(dx * c.p.tx + dy * c.p.ty) / Math.hypot(dx, dy) : 1
          ;[t, n] = [t + v * k * run, n + k * run]
        }
      c.tone = t / n
      let [t2, n2] = [0, 0]
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const v = twine.get(at(c.X + dx, c.Y + dy))
          if (v === undefined) continue
          const k = dx && dy ? 1 : dx || dy ? 2 : 4
          ;[t2, n2] = [t2 + v * k, n2 + k]
        }
      c.strand = t2 / n2
    }
    /* Beyond the flare it is shaded as the branch ends are (see `wood`): a body tone, two shade ribbons on the side away from
       the light, and short grain strokes of mixed tone that sway a little along it, as many for its width as a branch has.
       Drawn from `hash`, so the tree's own random numbers don't shift. */
    const strokes = Array.from({ length: Math.round(head0.w * 7 * clamp(total / 40, 0.5, 2)) }, (_, k) => {
      const rr = (j) => hash(id * 97 + k * 13 + j, pick * 31 + 5),
        start = rr(0) * total * 0.9
      return { start, end: start + 2 + rr(1) * 2.5, u: rr(2) * 1.7 - 0.85, sway: rr(3) * 9, a: rr(4), b: rr(5), c: rr(6) }
    })
    /* The tone of the branch-end shading at a point of the root: `v` is how far across it towards its shaded side, -1..1. */
    // its direction smoothed along it over about a width and a half, so the light on it turns gently through its bends
    const segs = path.slice(0, -1).map((a, i) => {
        const b = path[i + 1],
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1
        return { tx: (b.x - a.x) / l, ty: (b.y - a.y) / l, at: lens[i] + l / 2 }
      }),
      reachT = Math.max(2, head0.w * 0.75),
      calmDir = segs.map(({ at }) => {
        let [x, y] = [0, 0]
        for (const q of segs) {
          const k = Math.max(0, 1 - Math.abs(q.at - at) / reachT)
          ;[x, y] = [x + q.tx * k, y + q.ty * k]
        }
        const l = Math.hypot(x, y) || 1
        return [x / l, y / l]
      })
    /* How directly its side at u > 0 faces the sun, -1..1, from its smoothed direction at p: the light runs smoothly round it
       instead of jumping sides where it turns. */
    const facingSun = (p) => {
      const [a, b] = [calmDir[p.i] ?? calmDir.at(-1), calmDir[p.i + 1] ?? calmDir[p.i] ?? calmDir.at(-1)],
        [tx, ty] = [lerp(a[0], b[0], p.t), lerp(a[1], b[1], p.t)]
      return clamp((-ty * light[0] + tx * light[1]) / Math.hypot(light[0], light[1]), -1, 1)
    }
    /* The tone of the branch-end shading at a point of the root, as a lit cylinder: `fs` is how directly its side at u > 0
       faces the sun. The lit band is narrow, the shade wraps round past the middle, and the far edge on the shaded side
       catches a tone of light thrown back. In the trunk's shadow, `large` low, it is darker all over. */
    const branchy = (p, fs, large, dim, onRock) => {
      // its band edges wander slowly, half a pixel either way along it, so they look drawn rather than ruled
      const wob = ((soft(p.along / 10, id * 1.7 + 3) - 0.5) * 1) / Math.max(1, p.half),
        // its band edges broken into short teeth: along each row of pixels across it, runs of one to three pixels nudge
        // the light up or down a little, so two bands interlock rather than meet on a ruled line
        row = Math.round(p.u * p.half),
        run = Math.floor(p.along / (1 + 2 * hash(row + 40, id)) + hash(row, id + 9) * 3),
        teeth = (hash(run * 7 + row, id * 13 + 5) - 0.5) * 0.22,
        lit = cylinder(clamp(p.u + wob, -1, 1), fs * Math.hypot(light[0], light[1]), light[2], p.half, onRock, teeth)
      // in the trunk's shadow, near where it leaves the trunk, a whole bark step darker (never below the core), so the
      // trunk's shadow side runs on into it with the same edge, broken a little along it
      const band = dim + (hash(Math.floor(p.along / 2), id + 31) - 0.5) * 0.3 > 0.5 ? Math.max(0.2, lit - 0.2) : lit
      let t = band
      // bark flecks: short strokes along it, a tone lighter or darker than their band; thickest in the light and mid
      // bands, few in the core shadow, and now and then a pixel or two of light caught on the highlight
      for (const k of strokes) {
        if (p.along < k.start || p.along > k.end) continue
        if (Math.abs(p.u - (k.u + Math.sin((p.along / 2) * 0.8 + k.sway) * 0.13)) * p.half >= 0.5) continue
        if (band <= 0.2 && k.a > 0.3) continue // few in the core shadow
        if (band >= 0.8 && k.a > 0.25) continue // the highlight only now and then catches more light
        if ((band === 0.6 || band <= 0.2) && k.c > 0.5) continue // half as many on the lit side and in the core, so the bands read first
        // bark keeps only every third tone, so a fleck steps one of those: a step that shows
        // (a darker one never down to the near-black of the shadow edge, which would read as a scratch)
        const q = Math.round((band * 15) / 3) * 3
        // the highlight's colour stays in the highlight: the lit band and the highlight take darker flecks, the mid band
        // and the core lighter ones, never more than the next band up
        t = (q + (q >= 9 ? -3 : 3)) / 15
        return clamp(t, 0, 1)
      }
      return clamp(t, band - 1 / 15, band + 1 / 15) // its grain never more than a tone off its band
    }
    const grooved = new Map() // its groove pixels, and the tone each had before, so a short run can be taken back
    for (const { o, X, Y, p, trunk, body, q, tone: value, strand, inward, up, frac, sub, crease, rim, large, dim } of cells) {
        // its light quantised to the trunk's own bands of tone, with no dither, so its planes break as the trunk's do; its top
        // never more than one band below the trunk's lit band, however steeply it runs downhill
        // the top band only on the crown of a strand
        let level = Math.min(clamp(Math.floor(value * bands.length), 0, bands.length - 1), Math.abs(sub) < 0.4 && large > 0.55 ? bands.length - 1 : bands.length - 2)
        // in shadow, its outermost pixel on the side away from the trunk catches a faint light thrown back off the rock: one
        // band above the shadow, never above the middle band
        const reflect = dim > 0.5 && frac > 0.15 && inward < -0.15 && (1 - Math.abs(p.u)) * p.half < 1
        if (reflect) level = Math.min(level + 1, 2)
        // a single accent of the top band on the crown of its lit strand, over the stretch nearest the flare, as the trunk's
        // strands have
        let tone = lerp(strand, bands[frac > 0.03 && frac < 0.28 && Math.abs(sub) < 0.18 && up > 0 && large > 0.6 ? bands.length - 1 : level], q)
        // over the first 40% of it, its crotch-facing edge is as dark as the trunk's darkest
        if (inward > 0.15 && (1 - Math.abs(p.u)) * p.half < 2.2 && frac < 0.4) tone -= 1.5 / 15 // a soft shadow, not a black line
        // the creases between its strands, unbroken, as dark as the trunk's; and on its shadow side a dark rim, broken where a
        // strand's lit crown meets the edge
        if (crease || (rim && level < 3 && !reflect)) tone -= 1 / 15 // a soft groove, a tone below the body
        // its underside, where it presses on the rock or lies on another root, darkens into the bark's pits, and is near
        // black right where it touches, over the inner part of its length
        const rests = (d) => !where(X + 0.5, Y + 0.5 + d) && !(Y < gy && isBark(read(X, Y + d)))
        if (rests(1)) tone = Math.min(tone, body * 0.45, stone(X, Y + 1) ? (inner60(p.along) ? 0.12 : bands[0]) : 1)
        // past the flare it eases into the branch-end shading
        const fs = facingSun(p),
          wr = clamp((frac - 0.1) / 0.3, 0, 1) // eased in over 10–40% of its length, so no seam shows and its own round shading covers most of it
        tone = lerp(tone, branchy(p, fs, large, dim, rests(1) && stone(X, Y + 1)), wr * wr * (3 - 2 * wr))
        // and a soft dark, not black, right where it lies on rock, so no long black line runs under it
        if (wr > 0 && rests(1) && stone(X, Y + 1) && stone(X - 1, Y + 1) && stone(X + 1, Y + 1)) tone = Math.min(tone, lerp(tone, 0.16, wr))
        // where it grows out of the trunk, its tones ease from the trunk's own painted bark into the root's
        const e = clamp((Y - gy + h) / (h * 1.15), 0, 1),
          take = e * e * (3 - 2 * e)
        if (trunk) tone = lerp((read(X, Y) - BARK) / 15, tone, take)
        mat[o] = BARK + clamp(Math.round(tone * 15), 0, 15)
        who[o] = id
      }
    // lines only, no dots: a groove pixel in a run of fewer than four along the grain takes back its tone
    const inGroove = (X, Y) => grooved.has(at(X, Y))
    for (const { o, X, Y, p } of cells) {
      if (!grooved.has(o) || who[o] !== id) continue
      const [dx, dy] = [Math.round(p.tx), Math.round(p.ty)]
      let run = 1
      for (const sgn of [1, -1]) for (let k = 1; k < 4 && inGroove(X + sgn * k * dx, Y + sgn * k * dy); k++) run++
      if (run < 4) mat[o] = BARK + clamp(Math.round(grooved.get(o) * 15), 0, 15)
    }
    // no lone near-black pixel: one with no near-black neighbour along the grain takes the side tone
    const black = BARK + clamp(Math.round(darkest * 15), 0, 15),
      inky = (X, Y) => at(X, Y) >= 0 && mat[at(X, Y)] && mat[at(X, Y)] <= black
    for (const { o, X, Y, p } of cells) {
      if (mat[o] > black || who[o] !== id) continue
      const [dx, dy] = [Math.round(p.tx), Math.round(p.ty)]
      if (!inky(X + dx, Y + dy) && !inky(X - dx, Y - dy)) mat[o] = BARK + clamp(Math.round(flank * 15), 0, 15)
    }
  })

  /* Where two roots part, each is a bark step darker along the side that faces the other, a pixel or two in, near the
     foot: the light can't reach far into the crotch. Never into the near-black. */
  const parted = []
  for (let j = 0; j < bh; j++)
    for (let i = 0; i < bw; i++) {
      const o = j * bw + i,
        [X, Y] = [X0 + i, Y0 + j]
      if (!mat[o] || who[o] < 0 || Y > gy + h * 0.5) continue
      for (const s of [-1, 1]) {
        const mine = (k) => at(X + s * k, Y) >= 0 && who[at(X + s * k, Y)] === who[o]
        const e = mine(1) ? (mine(2) ? 2 : 1) : 0 // how far in from its edge on that side
        if (e > 1) continue
        const g = [1, 2, 3, 4, 5].find((k) => {
          const q = at(X + s * (e + k), Y)
          return q >= 0 && mat[q] && who[q] >= 0 && who[q] !== who[o]
        })
        if (g && (e === 0 || g <= 3)) parted.push(o)
      }
    }
  for (const o of parted) mat[o] = Math.max(BARK + 3, mat[o] - 3)

  /* Web the gaps between neighbouring roots and the trunk near its foot with bark, where there is no rock to show, so they
     read as one flaring base rather than fingers. */
  const wood = (X, Y) => {
    const o = at(X, Y)
    return (o >= 0 && mat[o] > 0) || (isBark(read(X, Y)) && !stone(X, Y))
  }
  for (let Y = Math.round(gy - h * 0.25); Y <= gy + h * 0.5; Y++) {
    let last = null
    for (let X = Math.floor(x - 2.6 * h); X <= x + 2.6 * h; X++) {
      if (!wood(X, Y)) continue
      if (last !== null && X - last > 1 && X - last <= h * 0.7)
        for (let k = last + 1; k < X; k++) // darkest in the middle of the crevice, where the roots part
          if (at(k, Y) >= 0 && !stone(k, Y)) [mat[at(k, Y)], who[at(k, Y)]] = [Math.max(BARK, web(k, Y) - Math.round(3 * Math.sin((Math.PI * (k - last)) / (X - last)))), 0]
      last = X
    }
  }

  /* Nothing may hang in the air. Going up each column from the bottom, a root pixel, or the trunk's near its foot, must rest
     on rock or bark within a pixel: a short gap under it is filled with shadowed bark, as a buttress; over a long one a root
     pixel is dropped, and the trunk is carried down to the rock whatever the gap. */
  const solid = (X, Y) => stone(X, Y) || wood(X, Y)
  for (let i = 0; i < bw; i++)
    for (let j = bh - 2; j >= 0; j--) {
      const X = X0 + i,
        Y = Y0 + j,
        o = j * bw + i,
        foot = !mat[o] && Y >= gy - h * 0.4 && isBark(read(X, Y)) && !stone(X, Y)
      if (!(mat[o] || foot) || solid(X, Y + 1)) continue
      let k = 1
      while (j + k < bh && !solid(X, Y + k)) k++
      if (j + k < bh && (foot || k - 1 <= h * 0.5)) for (let m = 1; m < k; m++) [mat[o + m * bw], who[o + m * bw]] = [foot ? web(X, Y + m) : BARK + clamp(Math.round(range(0.2) * 15), 0, 15), 0]
      else if (mat[o]) mat[o] = 0
    }

  /* Each root throws a shadow on what lies just under it: a root behind it, or the rock. */
  const paint = [],
    shade = []
  for (let j = 0; j < bh; j++)
    for (let i = 0; i < bw; i++) {
      const o = j * bw + i,
        X = X0 + i,
        Y = Y0 + j,
        cast = [1, 2, 3].find((d) => {
          const q = at(X + Math.round(sun * d * 0.6), Y - d) // down and away from the sun
          return q >= 0 && who[q] > who[o]
        })
      if (mat[o]) paint.push([X, Y, cast && Y > gy - h * 0.2 ? Math.max(BARK, mat[o] - 3) : mat[o]])
      else {
        if (cast && Y > gy - 2) shade.push([X, Y, [6, 3, 3][cast - 1]]) // in whole rock steps, which the tidying keeps
        else if (j > 0 && mat[o - bw] && Y > gy - 2) shade.push([X, Y, 3]) // a line of a step where root and rock touch; the shadow proper falls away from the sun (see `grip` in land.js)
        if (Y > gy && isBark(read(X, Y)) && stone(X, Y)) clear(X, Y) // below the ledge, over the rock, the trunk ends; only the roots go on
      }
    }
  for (const [X, Y, d] of crackLine) if (!(at(X, Y) >= 0 && mat[at(X, Y)])) shade.push([X, Y, d])
  return { paint, soil, shade }
}

/* A twig from a limb out to a pad: thick where it leaves, thin at the tip, with two small elbows so it isn't a ruled line. */
const crook = (a, b, k, fine) => {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy) || 1,
    [nx, ny] = [-dy / len, dx / len],
    bend = (t, j) => (hash(k + j, a.x) - 0.5) * len * 0.22 * Math.sin(t * Math.PI)
  return [
    { x: a.x, y: a.y, w: 3.6 * fine },
    ...[0.35, 0.68].map((t, j) => ({ x: a.x + dx * t + nx * bend(t, j), y: a.y + dy * t + ny * bend(t, j) + len * 0.06, w: (3.3 - t * 2.6) * fine })),
    { x: b.x, y: b.y, w: 1 * fine },
  ]
}

/* A steady pseudo-random number in 0..1 for a pair of numbers, for picking things per bark plate without using `r`. */
/* The tone of a root at `u` across it (-1..1) as a lit cylinder, in the classic bands. Its normal there is turned `u` of the
   way round from facing the viewer; `across` is the sun's pull towards its u > 0 side and `lz` its pull towards the viewer,
   so the brightest band lies a little in from the lit edge, not on it. A narrow highlight, a light and a mid band, then the
   core shadow just past where the light leaves it, and on its far edge a pixel of light thrown back, or, where it lies on
   rock, the dark where they meet. A thin root (`half` under 2.5 pixels) keeps only three bands. */
function cylinder(u, across, lz, half, onRock, nudge = 0) {
  // how far across it from its sunlit edge (0) to its far edge (1); `nudge` shifts it a little, to break the band edges
  const f = clamp((1 - u * (Math.sign(across) || 1)) / 2 - nudge * 0.5, 0, 1),
    edge = (1 - Math.abs(u)) * half < 1 && u * across < 0 // its outermost pixel on the shadow side
  // its tones on the steps bark keeps (every third of sixteen: 0.2, 0.4, 0.6, 0.8), one visible step apart, laid out
  // as a painter bands a cylinder: a lit side about a third of its width with a narrow highlight set in from the edge,
  // a mid band, and a dark core about a third wide on the far side, whose very edge catches a step of light thrown
  // back unless it lies on the rock
  if (edge) return onRock ? 0.2 : 0.4
  if (half >= 2.5 && f > 0.1 && f < 0.24) return 0.8
  return f < 0.32 ? 0.6 : f < 0.64 ? 0.4 : 0.2
}

const hash = (a, b) => {
  const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return h - Math.floor(h)
}

/* Smooth value noise in 0..1 at (x, y), from `hash`, so it draws no random numbers. */
const soft = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = (x - i) * (x - i) * (3 - 2 * (x - i)),
    w = (y - j) * (y - j) * (3 - 2 * (y - j))
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), w)
}

/* Paint old wood in two passes of thought. First the form: each limb is shaded as one round cylinder, lit on the sun's side and
   darkest along its shadow edge. Then the bark: short pale strokes, a pixel or two wide and a few long, that follow the slant of the grain and each sit on a
   small dark pit. They crowd on the lit side and thin out into the shadow. The pattern is laid out in pixels of the finished
   picture, so it stays crisp at any size. Roots are shaded flatter, as if pressed against the rock: a lit upper edge, a broad
   even top and a dark underside; their strokes are longer and run straight along them, as ridges. The trunk also gets one
   knot. */
function timber(g, path, n, pens, fine, sun, y, id, old = false, root = false) {
  if (g === DRY) return // it uses no random numbers
  /* How far the bark leans from the older painting's long, calm grooves (0) toward the twisting strokes (1).
     0.2 is variant A (the original, faintly twisted), 0.5 is B (an even blend), 0.8 is C (more twist and strokes). */
  const BLEND = 0.5
  const LOW = 4.5, // how many trunk widths up from its foot its lower stretch reaches
    UP = 0.7, // how much of the lower stretch's calmer light the trunk above it keeps
    UP_S = 0.6 // and how much of its grain strokes over the mid tones and darks
  const px = fine / 0.3, // one pixel of the finished picture
    strips = clamp(Math.round(Math.max(...path.map((p) => p.w * Math.max(p.l ?? 1, p.r ?? 1))) / (px * 1.15)), 5, 96), // about one per pixel, flare included
    w0 = path.w0 ?? path[0].w,
    twist = 0.15 + BLEND * 1.1, // how much of the full twist the grain keeps
    slant = (root ? 0.03 : (old ? 0.42 : 0.25) * twist) * (id % 2 ? -1 : 1), // how far the grain drifts across per pixel along, so it twists round
    cell = root ? 14 : 9, // pixels between strokes along one groove
    knot = { v: 4.6 + n(id, 1, 3) * 2, u: n(id, 2, 3) - 0.5 }
  /* A point step t of the way from path step i to the next, at side u. */
  const at = (i, t, u) => {
    const a = beside(path, i, u),
      b = beside(path, i + 1, u)
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
  }
  /* The bark's large shapes at gx pixels round (drifting with the twist) and b along, `foot` 1 where the trunk meets the
     rock: long, wandering dark grooves, each with a lit lip beside it, broad calm bands of tone, and deep folds that open
     toward the foot, as the older painting has them. Gives the change of tone and whether this is the groove's dark core. */
  const broad = (gx, b, foot) => {
    const gu = (gx * px) / w0, // trunk widths round
      gv = (b * px) / w0, // trunk widths along
      crack = Math.abs(n(gu * 9 + id + n(gv * 0.8, id, 6) * 1.6, gv * 0.5, 4) - 0.5),
      bands = (n(gu * 9 + id * 0.3, gv * 1.1, 5) - 0.5) * 0.5,
      fold = Math.sin(gu * 15 + id + n(gv * 0.8, id, 7) * 2),
      deep = crack < 0.065 || fold < -0.7 * (1 - foot * 0.25)
    let tone = bands + foot * fold * 0.2
    if (crack < 0.065) tone -= 0.44
    else if (crack < 0.115) tone += 0.14 // a dark split with a lit lip beside it
    if (fold < -0.55) tone -= foot * 0.3
    return { tone, deep }
  }
  let v = 0,
    along = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i],
      q = path[i + 1],
      l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      facing = (-(q.y - p.y) * sun * 0.62 - (q.x - p.x) * 0.62) / l,
      sunk = old ? clamp(1 - (y - p.y) / (w0 * 0.32), 0, 1) * 0.1 : 0, // darker where it meets the rock
      foot = old ? clamp(1 - (y - p.y) / (w0 * 2.4), 0, 1) : 0, // where the folds open
      // the trunk's lower stretch, from where its big twist starts down to its foot, 0 above it, where nothing changes
      zone = old ? clamp((p.y - (y - w0 * LOW)) / (w0 * 3), 0, 1) : 0, // 0 above its lower stretch, easing to 1 within it
      // how fully its calmer light reaches here: in full low down, and fading to UP of it over the rest of the trunk
      low = old ? lerp(UP, 1, zone * zone * (3 - 2 * zone)) : 0,
      // and how fully the grain strokes run over its mid tones and darks
      lowS = old ? lerp(UP_S, 1, zone * zone * (3 - 2 * zone)) : 0,
      steps = Math.max(1, Math.round(l / (px * 1.3)))
    for (let k = 0; k < strips; k++) {
      const u = ((k + 0.5) / strips) * 2 - 1,
        d = old ? Math.hypot((u - knot.u) * 0.8, (v - knot.v) * 0.9) : 9,
        bow = u + (d < 1 ? (u - knot.u) * (1 - d) * -0.7 : 0), // the grain bends round the knot
        a = (Math.asin(clamp(bow, -1, 1)) * p.w * 0.5 * ((u < 0 ? p.l : p.r) ?? 1)) / px, // pixels round the surface from the middle, so a swollen side or the flared foot isn't smeared
        side = u * Math.sign(facing || 1), // 1 at the lit edge, -1 at the shadow edge
        top = (-u * (q.x - p.x)) / l, // 1 along a root's upper edge, -1 along its underside, 0 where it runs straight down
        form = root
          ? 0.3 + facing * u * 0.3 + clamp((top - 0.45) * 0.45, 0, 0.16) - clamp((-top - 0.35) * 0.5, 0, 0.2)
          : 0.3 + facing * u * 0.55 + 0.18 * Math.sqrt(1 - u * u) - clamp((-side - 0.5) * 0.7, 0, 0.22),
        flat0 = root ? Math.max(form - 0.04, 0.1 + form * 0.22) : Math.max(form - 0.06, 0.04 + form * 0.15), // the shadow side runs down toward the darkest brown
        // low on the trunk its light is a narrower band, easing in rather than stepping
        flat = flat0 - low * 0.06 * clamp((form - 0.3) / 0.35, 0, 1) ** 0.7
      for (let j = 0; j < steps; j++) {
        const b = (along + (l * j) / steps) / px, // pixels along the limb
          gx = a + b * slant,
          big0 = root ? { tone: 0, deep: false } : broad(gx, b, foot),
          big = low ? { tone: big0.tone * (1 - 0.35 * low), deep: big0.deep } : big0, // its bands calmer low down
          body = flat + big.tone, // the big grooves and bands come first; the strokes only sit on them
          col = Math.floor(gx / 2),
          inCol = gx - col * 2,
          bb = b + hash(col, id) * 7,
          row = Math.floor(bb / cell),
          inRow = bb - row * cell,
          len = (root ? 5 : 4) + hash(row, col) * (root ? 7 : 6),
          wide = 0.9 + hash(col, row + 9) * 0.6,
          ridge = root ? clamp(0.1 + (form - 0.22) * 2.6, 0.4, 0.88) : clamp((body - 0.46) * 4, 0, 1) * (0.1 + BLEND * 0.7), // strokes catch the light only on lit ridges
          // low on the trunk the strokes run over its mid tones and into its dark folds too, a little quieter there, so no
          // patch of it is flat
          ridge2 = lowS ? Math.max(ridge, lowS * (big.deep ? 0.3 : 0.45)) : ridge,
          lit = (lowS ? side > -0.75 : !big.deep && side > -0.2) && hash(col * 3.1 + id, row) < ridge2,
          stroke = lit && inCol < wide && inRow >= 1.2 && inRow < 1.2 + len,
          under = lit && inRow >= 1.2 && inRow < 1.2 + len && inCol >= wide && inCol < wide + 0.8, // a groove beside it, so it reads as a ridge, not a bump
          run = Math.floor(b / 40 + hash(col, id + 50) * 4), // long stretches of one groove
          crease = (root || body > 0.42) && hash(col, id + 51) < (root ? 0.18 : 0.06 + BLEND * 0.1) && inCol > 1 && hash(run, col + 52) < 0.7 // on lit wood some grooves run on as thin dark lines, then break off
        let tone = body
        // now and then light catches the top of a raised ridge on the trunk's lit side: a pixel or three of its brightest bark
        // at the upper end of a lit stroke, never in shadow
        const glint = old && stroke && side > 0.2 && body > 0.3 && inRow < 3.2 + hash(row, col + 78) * 2 && hash(row, col + 77) < 0.3
        if (stroke) tone += (0.1 + BLEND * 0.08 + ((inRow - 1.2) / len) * 0.05) * (1 - lowS * clamp(0.45 - body, 0, 0.45)) // pale, brightest at its upper end, quiet beside the big grooves
        else if (crease) tone = body * (root ? 0.3 : 0.5) // a fine dark line along the twist
        else if (under) tone = Math.min(tone, body * 0.55) // the dark pit it sits on
        if (glint) tone = Math.max(tone, 0.95)
        if (old) {
          if (d < 0.17) tone = Math.min(tone - 0.22, 0.06) // the knot's eye
          else if (d < 0.3) tone += 0.14
        }
        g.fillStyle = pens.bark(clamp(tone * (1 - sunk * 2.5), 0.02, 0.95))
        const bump = stroke && side > 0 && hash(row, col + 60) < 0.35 ? px / (p.w * 0.5) : 0, // now and then a lit stroke breaks the outline by a pixel
          lo = u - 1 / strips - (k === 0 ? bump : 0),
          hi = Math.min(1, u + 1.5 / strips) + (k === strips - 1 ? bump : 0),
          t0 = j / steps,
          t1 = (j + 1.5) / steps
        g.beginPath()
        g.lineTo(...at(i, t0, lo))
        g.lineTo(...at(i, t0, hi))
        g.lineTo(...at(i, t1, hi))
        g.lineTo(...at(i, t1, lo))
        g.closePath()
        g.fill()
      }
    }
    v += l / w0
    along += l
  }
}

/* Carry the trunk on from its last full stretch into the nearest mass of needles, thinning to a point, so it never ends in a
   bare stump. */
function leader(trunk, masses) {
  const top = trunk.at(-1),
    back = trunk.at(-6),
    m = masses.reduce((a, b) => (Math.abs(b.x - top.x) - b.w * 0.3 < Math.abs(a.x - top.x) - a.w * 0.3 ? b : a)),
    end = { x: lerp(top.x, m.x, 0.75), y: Math.min(m.y - m.h * 0.45, top.y - top.w) },
    long = Math.hypot(top.x - back.x, top.y - back.y) || 1,
    on = { x: top.x + ((top.x - back.x) / long) * top.w, y: top.y + ((top.y - back.y) / long) * top.w }
  const path = smooth(
    [
      { x: top.x, y: top.y, w: top.w },
      { ...on, w: top.w * 0.88 },
      { x: lerp(on.x, end.x, 0.5), y: lerp(on.y, end.y, 0.6), w: top.w * 0.62 }, // a gentle taper, so the trunk doesn't pinch into a stalk
      { ...end, w: top.w * 0.25 },
    ],
    6,
  )
  path.slice(1).forEach((p, i) => {
    const t = i / path.length
    trunk.push({ ...p, l: lerp(top.l, 1, t), r: lerp(top.r, 1, t) })
  })
}

/* Plan a big limb from `from` on the trunk to `end` under its pad: it leaves the trunk, dips, then climbs in a few elbows that
   turn it one way and the other, as an old pine's limbs do. */
function elbows(r, from, end, side, gap, wide, s) {
  const dx = end.x - from.x,
    dy = end.y - from.y,
    len = Math.hypot(dx, dy) || 1,
    [nx, ny] = [-dy / len, dx / len], // across the limb
    turn = r() < 0.5 ? -1 : 1
  return smooth(
    [
      { x: from.x, y: from.y + gap * 0.5, w: wide * 1.9 },
      { x: from.x + side * gap * 0.9, y: from.y + gap * 0.1, w: wide * 1.7 },
      ...[0.24, 0.44, 0.62, 0.8].map((t, k) => {
        const kink = (k % 2 ? turn : -turn) * len * (0.03 + r() * 0.03) // each elbow throws it the other way
        return {
          x: from.x + side * gap * (1 - t) + dx * t + nx * kink,
          y: from.y + dy * t + ny * kink + len * 0.08 * Math.sin(t * PI) + (r() - 0.5) * s * 0.015, // it sags, then lifts to the pad
          w: wide * (1.3 - t * 1.05),
        }
      }),
      { ...end, w: wide * 0.25 },
    ],
    4,
  )
}

/* Grow the whole tree. `ground(x)` gives the height of the rock it stands on, and `rock(x, y)`, if given, what that rock is like
   (see `roots`). Returns the box its paint fills, with its roots as `feet`. */
export function pine(g, r, x, y, s, lean, pens, fine = 1, kind = 'snaking', ground = () => y, rock = null) {
  const n = s < 40 * fine ? null : noise(`bark${r()}`).n
  g.save()
  g.lineCap = g.lineJoin = 'round'
  const small = s < 40 * fine,
    habit = HABITS[kind],
    way = Math.sign(lean) || 1,
    q = Math.max(s * 0.034, 2 * fine),
    trunk = (small ? sapling : (...a) => spine(a[0], n, ...a.slice(1)))(
      r,
      x,
      y,
      s,
      way * habit.lean * (0.7 + r() * 0.6),
      habit.tall,
    ),
    top = trunk.at(-1)
  const masses = (small ? habit.masses.slice(0, 4) : habit.masses)
    .filter((_, i) => i < 3 || small || r() > 0.1)
    .map(([up, reach, wide]) => {
      const w = s * wide * (0.92 + r() * 0.34),
        at = trunk[clamp(Math.round(((up - 0.08) / habit.tall) * trunk.length), 0, trunk.length - 1)]
      return {
        x: lerp(at.x, top.x, 0.5) + way * reach * s * (0.88 + r() * 0.28),
        y: y - s * (up - 0.13 + (r() - 0.5) * 0.05),
        w: w * 0.86,
        h: w * (small ? 0.4 : 0.27 + r() * 0.08),
        up,
      }
    })
  if (!small)
    for (const m of masses) {
      const at = trunk.reduce((a, b) => (Math.abs(b.y - m.y) < Math.abs(a.y - m.y) ? b : a)),
        out = m.x - at.x
      if (Math.abs(out) > s * 0.3) m.x = at.x + out * 0.8 // a long limb would run out nearly straight, so its pad comes in
    }
  if (!small)
    masses
      .sort((a, b) => b.y - a.y)
      .forEach((m, i) => {
        for (const low of masses.slice(0, i))
          if (Math.abs(m.x - low.x) < (m.w + low.w) * 0.42) m.y = Math.min(m.y, low.y - low.h * 1.25)
      }) // pads that overlap are lifted apart, so sky shows between them
  if (!small) for (const m of masses) m.y = Math.max(m.y, top.y - s * 0.03 + m.h * 0.2) // the crown sits on the trunk, never on a bare pole
  const limbs = [],
    twigs = [],
    feet = [],
    extra = [] // small pads on the sub-branches of long limbs
  for (const m of masses) {
    const want = m.y + s * (0.06 + (Math.abs(m.x - top.x) * 0.12) / s),
      from = (small ? trunk : trunk.filter((p) => p.y < y - s * 0.25)).reduce((a, b) =>
        Math.abs(b.y - want) < Math.abs(a.y - want) ? b : a,
      ),
      end = { x: lerp(from.x, m.x, 0.88), y: m.y - m.h * 0.2 },
      wide = Math.max(Math.min(from.w * 0.5, s * 0.022 + m.w * 0.045), small ? 1.1 * fine : s * 0.02),
      dx = end.x - from.x,
      dy = end.y - from.y
    const at = trunk.indexOf(from),
      low = trunk[Math.max(0, at - (small ? 2 : 7))],
      near = trunk[Math.max(0, at - (small ? 1 : 2))],
      side = Math.sign(dx) || way,
      gap = Math.max(from.w * 0.5, 1)
    const limb = small
      ? smooth(
          [
            { x: low.x, y: low.y, w: low.w * 0.2 },
            { x: near.x + side * near.w * 0.14, y: near.y, w: Math.max(near.w * 0.5, wide * 1.2) },
            {
              x: from.x + side * gap * 1.15,
              y: from.y + clamp(dy * 0.12, -gap, gap * 0.3) - gap * 0.25,
              w: wide * 1.2,
            },
            { x: from.x + dx * 0.42, y: from.y + dy * 0.42, w: wide * 0.95 },
            { ...end, w: wide * 0.3 },
          ],
          3,
        )
      : elbows(r, from, end, side, gap, wide, s) // it begins inside the trunk, and kinks on its way out
    if (!small) {
      limb.forEach((p, i) => {
        p.l = 0.84 + 0.4 * n(i * 0.4, at, 1)
        p.r = 0.84 + 0.4 * n(i * 0.4, at, 2)
      })
      for (let i = -4; i <= 4; i++) {
        const p = trunk[at + i]
        if (p) p[side * (trunk[at + 1]?.y > p.y ? -1 : 1) > 0 ? 'r' : 'l'] += 0.24 * (1 - Math.abs(i) / 5)
      }
    } // the trunk swells where a limb leaves it
    limbs.push(limb)
    const len = Math.hypot(dx, dy)
    if (!small && len > s * 0.22) {
      const fork = limb[(limb.length * (0.42 + r() * 0.12)) | 0],
        pad = { x: fork.x + side * len * (0.12 + r() * 0.1), y: fork.y - len * (0.3 + r() * 0.12), w: m.w * 0.5, h: m.w * 0.15, up: m.up },
        sub = smooth(
          [
            { x: fork.x - side * fork.w * 0.3, y: fork.y, w: fork.w * 0.75 },
            { x: lerp(fork.x, pad.x, 0.45) - side * len * 0.05, y: lerp(fork.y, pad.y, 0.5), w: fork.w * 0.5 },
            { x: pad.x, y: pad.y + pad.h * 0.3, w: fork.w * 0.22 },
          ],
          5,
        ) // a sub-branch rising to a small pad of its own
      limbs.push(sub)
      extra.push(pad)
      for (let i = 0; i < 3; i++) {
        const a = sub[(sub.length * (0.6 + r() * 0.3)) | 0]
        twigs.push(
          smooth(
            crook(a, { x: pad.x + (i - 1) * pad.w * 0.3, y: pad.y - pad.h * 0.3 }, i, fine),
            4,
          ),
        )
      }
    }
    if (!small)
      for (let i = 0; i < 5; i++) {
        const a = limb[(limb.length * (0.6 + r() * 0.36)) | 0],
          bx = m.x + (i / 4 - 0.5) * m.w * 0.8,
          by = m.y - m.h * (0.26 + r() * 0.12)
        twigs.push(
          smooth(
            crook(a, { x: bx, y: by }, i + 7, fine),
            4,
          ),
        )
      }
  }
  if (!small) leader(trunk, masses)
  masses.push(...extra)
  const behind = masses.filter((m, i) => i % 2 === 1),
    front = masses.filter((m) => !behind.includes(m)).sort((a, b) => a.y - b.y)
  for (const m of behind) mass(g, r, m, q, pens, fine, way)
  if (small) wood(g, r, [trunk, ...limbs], pens, fine, -way)
  else {
    // twigs and limbs go behind the trunk, so every join is hidden under its bark; on rock the root base is stamped on later
    if (!rock) for (const p of trunk) p.w *= 1 + 0.5 * clamp((p.y - y + trunk.w0 * 0.5) / (trunk.w0 * 0.5), 0, 1) ** 2 // the foot flares out
    for (let k = 0; k < 21; k++) r() // the numbers the old grown roots drew, so the rest of the tree keeps its layout
    const k = trunk.w0 / 16 // a cell of the root base (see `plant`), with room for its stretch
    if (rock) feet.push([{ x: x - 44 * k, y: y + 18 * k, w: 0 }, { x: x + 44 * k, y: y - 12 * k, w: 0 }])
    wood(g, r, twigs, pens, fine, -way)
    /* Keep only what lies above the rock, so the trunk ends at it. */
    const onRock = () => {
      g.beginPath()
      g.rect(x - s * 2, y - s * 2, s * 4, s * 1.8)
      for (let px = x - s * 0.7; px < x + s * 0.7; px += 2 * fine)
        g.rect(
          px,
          y - s * 0.21,
          2 * fine + 0.5,
          ground(px) + fine * 2 + trunk.w0 * 0.34 * n((px / trunk.w0) * 2.2, 3, 9) - y + s * 0.21,
        )
      g.clip()
    }
    // every outline goes down before any bark, so where a limb leaves the trunk the two woods meet with no dark seam between
    g.save()
    onRock()
    ribbon(g, trunk, -1, 1, pens.bark(0.06), fine * 0.8)
    g.restore()
    for (const p of limbs) ribbon(g, p, -1, 1, pens.bark(0.06), fine * 0.8)
    limbs.forEach((p, i) => timber(g, p, n, pens, fine, way, y, i * 7))
    g.save()
    onRock()
    timber(g, trunk, n, pens, fine, way, y, 50, true)
    g.restore()
    for (let m = 0; m < 4; m++) // the numbers the old moss tufts drew; the root base brings its own moss
      if (r() < 0.8) {
        if (r() >= 0.5) r()
        for (let k = 0; k < 5; k++) {
          r()
          r()
          tuft(DRY, r, 0, 0, 1, pens, 0.3 + r() * 0.3, fine)
        }
      }
  }
  for (const m of front) mass(g, r, m, q, pens, fine, way)
  g.restore()
  return Object.assign(reach([trunk, ...limbs, ...twigs, ...feet], masses, q), { base: !small && rock && { x, y, w0: trunk.w0 } })
}

/* Where a tree's paint can be: left, top, right and bottom, from everything it is made of. */
const reach = (parts, masses, q) => {
  const b = [1e9, 1e9, -1e9, -1e9],
    take = (x, y, w) => {
      b[0] = Math.min(b[0], x - w)
      b[1] = Math.min(b[1], y - w)
      b[2] = Math.max(b[2], x + w)
      b[3] = Math.max(b[3], y + w)
    }
  for (const path of parts) for (const p of path) take(p.x, p.y, p.w * 1.6 + q)
  for (const m of masses) {
    take(m.x - m.w * 0.62, m.y - m.h * 1.2, q * 2.5)
    take(m.x + m.w * 0.62, m.y + m.h * 0.2, q * 2.5)
  }
  return b
}

/* Paint the tree K times too large, then shrink it onto the pixel grid. Each pixel becomes needles or bark, whichever fills
   more of it, in the average tone of that material, so it reads as a detailed painting seen through pixels. Returns a patch
   of materials: { x, y, w, h, t }, 0 where there is no tree. On a `fine` grid its lines
   are thicker to match, and it is large enough already to be painted at its own size. `rock(x, y)` in layer pixels, if given,
   lets the roots feel the rock (see `roots`); the patch then also carries `feet`, the roots in layer pixels. */
export function pixelled(r, x, y, s, lean, kind, ground = () => y, dry = false, fine = 1, K = fine > 1 ? 1 : s < 45 ? 3 : 4, rock = null) {
  const x0 = Math.floor(x - s * 1.5),
    y0 = Math.floor(y - s * 1.3),
    W = Math.ceil(s * 3),
    H = Math.ceil(s * 1.75),
    big = dry ? DRY : new OffscreenCanvas(W * K, H * K).getContext('2d', { willReadFrequently: true })
  const box = pine(
    big,
    r,
    (x - x0) * K,
    (y - y0) * K,
    s * K,
    lean,
    { leaf: (t) => `rgb(${Math.round(t * 255)},0,110)`, bark: (t) => `rgb(${Math.round(t * 255)},255,110)` },
    K * fine * 0.3,
    kind,
    (px) => (ground(px / K + x0) - y0) * K,
    rock && ((px, py) => rock(px / K + x0, py / K + y0)),
  )
  if (dry) return null
  const a = clamp(Math.floor(box[0] / K), 0, W - 1),
    b = clamp(Math.floor(box[1] / K), 0, H - 1),
    w = clamp(Math.ceil(box[2] / K), a + 1, W) - a,
    h = clamp(Math.ceil(box[3] / K), b + 1, H) - b,
    wide = w * K,
    d = new Uint32Array(big.getImageData(a * K, b * K, wide, h * K).data.buffer),
    t = new Uint8Array(w * h)
  for (let Y = 0; Y < h; Y++)
    for (let X = 0; X < w; X++) {
      const at = Y * K * wide + X * K
      if (!(d[at + wide + 1] >>> 24) && !(d[at + (K - 1) * (wide + 1)] >>> 24)) continue
      let leaf = 0,
        wood = 0,
        lt = 0,
        wt = 0
      for (let j = 0, o = at; j < K; j++, o += wide - K)
        for (let i = 0; i < K; i++, o++) {
          const c = d[o],
            f = c >>> 24
          if (c & 0x8000) {
            wood += f
            wt += (c & 255) * f
          } else {
            leaf += f
            lt += (c & 255) * f
          }
        }
      if (leaf + wood >= K * K * 0.42 * 255)
        t[Y * w + X] =
          wood > leaf
            ? BARK + clamp(Math.round(Math.floor(wt / wood) / 17), 0, 15)
            : LEAF + clamp(Math.round(Math.floor(lt / leaf) / 17), 0, 15)
    }
  const patch = { x: x0 + a, y: y0 + b, w, h, t, feet: [] }
  if (box.base) {
    const bx = box.base.x / K + x0,
      { paint, soil, shade } = plant(
        patch,
        { x: bx, w0: box.base.w0 / K, flip: hash(bx, 3) < 0.5 ? -1 : 1, sx: 0.92 + hash(bx, 4) * 0.2, sy: 0.9 + hash(bx, 5) * 0.2, pick: Math.floor(hash(bx, 6) * ROOT_DESIGNS.length) },
        ground,
        rock,
        Math.sign(lean) || 1,
      )
    patch.feet.push(Object.assign([], { paint, soil, shade })) // for the rock to answer (see `grip` in land.js)
  }
  return patch
}

/* The ways a pine can grow, by name. */
export const HABIT_NAMES = Object.keys(HABITS)
