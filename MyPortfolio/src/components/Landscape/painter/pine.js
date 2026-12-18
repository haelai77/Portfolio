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
   above. Each elbow swells on its outer side, and the base flares
   into one broad foot, longer to one side (only where it stands upright, or it would balloon sideways). */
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
    const lump = (k) => 0.8 + 0.4 * n(i * 0.2 + id, k, 1) + 0.9 * clamp(n(i * 0.5 + id, k + 5, 2) - 0.56, 0, 1)
    p.l = lump(1) + 0.6 * Math.max(0, bend) + foot * (long ? 1.2 : 0.7)
    p.r = lump(2) + 0.6 * Math.max(0, -bend) + foot * (long ? 0.7 : 1.2)
  })
  return Object.assign(path, { w0 })
}

/* Plan the root tips: short, low and tapering, they run out from under the foot and sink into the rock. */
function roots(r, trunk, x, y, ground) {
  const w0 = trunk.w0,
    foot = trunk.find((p) => p.y < y),
    far = r() < 0.5 ? -1 : 1
  return [
    [far, 0.9, 1.5],
    [-far, 0.9, 0.9],
    [far, 0.4, 0.5],
    [-far, 0.5, 0.6],
  ].map(([side, near, long]) => {
    const edge = w0 * 0.5 * (side < 0 ? foot.l : foot.r),
      from = x + side * edge * near * 0.75,
      w = w0 * (0.2 + r() * 0.12)
    let reach = w0 * long * (0.8 + r() * 0.5)
    while (reach > w0 * 0.3 && ground(from + side * (edge * 0.3 + reach)) > y + w0 * 0.6) reach *= 0.85 // it stays on the rock rather than dangling
    return smooth(
      [
        { x: from - side * w0 * 0.2, y: ground(from) - w * 0.9, w },
        { x: from + side * w0 * 0.06, y: ground(from) - w * 0.3, w },
        ...[0.35, 0.7, 1].map((t) => {
          const px = from + side * (edge * 0.3 + reach * t)
          return { x: px, y: ground(px) + w * (t * 0.5 - 0.2) + (r() - 0.5) * w * 0.5, w: Math.max(1, w * (1.02 - t)) }
        }),
      ],
      6,
    )
  })
}

/* Paint old wood. Every small patch gets one tone, from which way it faces, the cracks in its bark (long, wandering,
   following the grain), deep folds that open toward the foot, one hollow there and one knot higher up. */
function timber(g, path, n, pens, fine, sun, y, id, old = false) {
  if (g === DRY) return // it uses no random numbers
  const strips = clamp(Math.round((Math.max(...path.map((p) => p.w)) / fine) * 0.55), 5, 30),
    w0 = path.w0 ?? path[0].w,
    knot = { v: 4.6 + n(id, 1, 3) * 2, u: n(id, 2, 3) - 0.5 },
    pit = -sun * 0.3
  let v = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i],
      q = path[i + 1],
      l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      next = Math.min(i + 2, path.length - 1),
      facing = (-(q.y - p.y) * sun * 0.62 - (q.x - p.x) * 0.62) / l,
      foot = old ? clamp(1 - (y - p.y) / (w0 * 2.4), 0, 1) : 0
    v += l / w0
    for (let k = 0; k < strips; k++) {
      const u = ((k + 0.5) / strips) * 2 - 1,
        d = old ? Math.hypot((u - knot.u) * 0.8, (v - knot.v) * 0.9) : 9,
        bow = u + (d < 1 ? (u - knot.u) * (1 - d) * -0.5 : 0),
        wide = p.w / w0,
        grain = n(bow * 4.2 * wide + id + n(v * 0.9, id, 6) * 1.6, v * 0.62, 4),
        fleck = n(bow * 10 * wide + id, v * 1.9, 5),
        fold = Math.sin(bow * 8.5 + id + n(v * 0.8, id, 7) * 2)
      let tone = 0.3 + facing * u * 0.5 + 0.2 * Math.sqrt(1 - u * u) + (fleck - 0.5) * 0.6
      const crack = Math.abs(grain - 0.5)
      if (crack < 0.06) tone -= 0.42
      else if (crack < 0.12) tone += 0.16 // a dark split with a lit lip beside it
      tone += foot * fold * 0.2
      if (fold < -0.55) tone -= foot * 0.3
      if (old) {
        const inside = Math.hypot(
          ((u - pit) * wide * ((u < 0 ? p.l : p.r) ?? 1)) / 0.26,
          (y - p.y - w0 * 0.05) / (w0 * 0.55),
        )
        if (inside < 1 + (fleck - 0.5) * 0.5) tone = 0.02 + inside * 0.06
        if (d < 0.17) tone = 0.03
        else if (d < 0.3) tone += 0.16
      }
      g.fillStyle = pens.bark(clamp(tone - (y - p.y < w0 * 0.16 && old ? 0.14 : 0), 0.02, 0.9))
      g.beginPath()
      const a = u - 1 / strips,
        b = Math.min(1, u + 1.5 / strips)
      g.lineTo(...beside(path, i, a))
      g.lineTo(...beside(path, i, b))
      g.lineTo(...beside(path, next, b))
      g.lineTo(...beside(path, next, a))
      g.closePath()
      g.fill()
    }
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
      { ...on, w: top.w * 0.8 },
      { x: lerp(on.x, end.x, 0.5), y: lerp(on.y, end.y, 0.6), w: top.w * 0.45 },
      { ...end, w: top.w * 0.12 },
    ],
    6,
  )
  path.slice(1).forEach((p, i) => {
    const t = i / path.length
    trunk.push({ ...p, l: lerp(top.l, 1, t), r: lerp(top.r, 1, t) })
  })
}

/* Grow the whole tree. `ground(x)` gives the height of the rock it stands on. */
export function pine(g, r, x, y, s, lean, pens, fine = 1, kind = 'snaking', ground = () => y) {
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
    masses
      .sort((a, b) => b.y - a.y)
      .forEach((m, i) => {
        for (const low of masses.slice(0, i))
          if (Math.abs(m.x - low.x) < (m.w + low.w) * 0.42) m.y = Math.min(m.y, low.y - low.h * 1.25)
      }) // pads that overlap are lifted apart, so sky shows between them
  if (!small) for (const m of masses) m.y = Math.max(m.y, top.y - s * 0.03 + m.h * 0.2) // the crown sits on the trunk, never on a bare pole
  const limbs = [],
    twigs = [],
    feet = []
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
      : smooth(
          [
            { x: from.x, y: from.y + gap * 0.5, w: wide * 1.9 },
            { x: from.x + side * gap * 0.9, y: from.y + gap * 0.1, w: wide * 1.7 },
            ...[0.2, 0.34, 0.5, 0.66, 0.82].map((t, k) => ({
              x: from.x + side * gap * (1 - t) + dx * t + (r() - 0.5) * s * 0.03,
              y: from.y + dy * (t + (k % 2 ? 0.04 : -0.03)) + (r() - 0.5) * s * 0.025,
              w: wide * (1.3 - t * 1.05),
            })),
            { ...end, w: wide * 0.25 },
          ],
          5,
        ) // it begins inside the trunk, and kinks on its way out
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
    if (!small)
      for (let i = 0; i < 5; i++) {
        const a = limb[(limb.length * (0.6 + r() * 0.36)) | 0],
          bx = m.x + (i / 4 - 0.5) * m.w * 0.8,
          by = m.y - m.h * (0.26 + r() * 0.12)
        twigs.push(
          smooth(
            [
              { x: a.x, y: a.y, w: 1.5 * fine },
              { x: lerp(a.x, bx, 0.5), y: lerp(a.y, by, 0.4) + s * 0.012, w: 1.1 * fine },
              { x: bx, y: by, w: 0.7 * fine },
            ],
            4,
          ),
        )
      }
  }
  if (!small) leader(trunk, masses)
  const behind = masses.filter((m, i) => i % 2 === 1),
    front = masses.filter((m) => !behind.includes(m)).sort((a, b) => a.y - b.y)
  for (const m of behind) mass(g, r, m, q, pens, fine, way)
  if (small) wood(g, r, [trunk, ...limbs], pens, fine, -way)
  else {
    // twigs, limbs and root tips go behind the trunk, so every join is hidden under its bark
    feet.push(...roots(r, trunk, x, y, ground))
    const parts = [...limbs, ...feet]
    wood(g, r, twigs, pens, fine, -way)
    for (const p of feet)
      ribbon(
        g,
        p.map((q) => ({ ...q, y: q.y + fine * 3 })),
        -1,
        1,
        pens.bark(0.01),
      )
    for (const p of parts) ribbon(g, p, -1, 1, pens.bark(0.02), fine * 0.8)
    parts.forEach((p, i) => timber(g, p, n, pens, fine, way, y, i * 7))
    g.save()
    g.beginPath()
    g.rect(x - s * 2, y - s * 2, s * 4, s * 1.8)
    for (let px = x - s * 0.7; px < x + s * 0.7; px += 2 * fine)
      g.rect(
        px,
        y - s * 0.21,
        2 * fine + 0.5,
        ground(px) + fine * 2 + trunk.w0 * 0.34 * n((px / trunk.w0) * 2.2, 3, 9) - y + s * 0.21,
      )
    g.clip() // the trunk ends at the rock
    ribbon(g, trunk, -1, 1, pens.bark(0.02), fine * 0.8)
    timber(g, trunk, n, pens, fine, way, y, 50, true)
    g.restore()
    for (const p of feet)
      if (r() < 0.8)
        for (let k = 0, at = r() < 0.5 ? -1 : (-p.length * (0.3 + r() * 0.3)) | 0; k < 5; k++) {
          const q = p.at(Math.max(-p.length, at - ((r() * 5) | 0)))
          tuft(g, r, q.x + (r() - 0.5) * s * 0.02, q.y + fine * 2, s * 0.015, pens, 0.3 + r() * 0.3, fine)
        } // moss laps over some ends
  }
  for (const m of front) mass(g, r, m, q, pens, fine, way)
  g.restore()
  return reach([trunk, ...limbs, ...twigs, ...feet], masses, q)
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
   are thicker to match, and it is large enough already to be painted at its own size. */
export function pixelled(r, x, y, s, lean, kind, ground = () => y, dry = false, fine = 1, K = fine > 1 ? 1 : s < 45 ? 3 : 4) {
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
  return { x: x0 + a, y: y0 + b, w, h, t }
}

/* The ways a pine can grow, by name. */
export const HABIT_NAMES = Object.keys(HABITS)
