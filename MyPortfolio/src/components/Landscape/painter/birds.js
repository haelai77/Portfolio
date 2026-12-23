/* The swifts as they look in the picture: how large, behind what, and when some of them settle in the trees. */

import { SHELL } from './boat.js'
import { painted } from './brush.js'
import { pad } from './colour.js'
import { BARK, CLEAR, LEAF, SCRUB, SPEED, clamp, ease } from './materials.js'
import { rng } from './random.js'

/* One swift: two sickle wings and a slim body with a forked tail, turned in 3D by heading and bank. `box` grows to take in
   every pixel it sets. */
function swift(s, px, box, b, x, y, near, ink) {
  const { W } = s,
    H = s.air[0].height
  const v = Math.hypot(b.vx, b.vy, b.vz) || 1,
    fx = b.vx / v,
    fy = b.vy / v,
    fz = b.vz / v,
    flat = Math.hypot(fx, fz) + 1e-6,
    sx = -fz / flat,
    sz = fx / flat,
    ux = sz * fy,
    uy = -flat,
    uz = -sx * fy,
    c = Math.cos(b.roll),
    n = Math.sin(b.roll),
    T = 0.5
  const S = spanOf(W, s.H, near) * b.size,
    wx = sx * c - ux * n,
    wy = -uy * n + (sz * c - uz * n) * T,
    lx = ux * c + sx * n,
    ly = uy * c + (uz * c + sz * n) * T,
    gy = fy + fz * T,
    beat = b.flapping ? Math.sin(b.beat) * 0.6 : 0.12
  const dot = (a, b) => {
      a = Math.round(x + a * S)
      b = Math.round(y + b * S)
      if (a < 0 || a >= W || b < 0 || b >= H) return
      px[b * W + a] = ink
      if (a < box[0]) box[0] = a
      if (b < box[1]) box[1] = b
      if (a > box[2]) box[2] = a
      if (b > box[3]) box[3] = b
    },
    fine = 0.6 / S
  for (const k of [-1, 1])
    for (let q = 0; q <= 1; q += fine * 0.7) {
      // out to the wrist, then swept back to a point
      const p = 2 * q * (1 - q),
        e = q * q,
        out = k * (p * 0.62 + e * 1.2),
        ahead = 0.12 * (1 - q) ** 2 + p * 0.38 - e * 0.5,
        lift = beat * (p * 0.4 + e),
        a = wx * out + fx * ahead + lx * lift,
        o = wy * out + gy * ahead + ly * lift
      for (let d = 0, deep = 0.36 * (1 - q) ** 0.6; d <= deep; d += fine) dot(a - fx * d, o - gy * d)
    }
  for (let d = -0.7; d <= 0.5; d += fine)
    for (let i = 0, girth = 0.13 * (1 - (d / 0.72) ** 2); i <= girth; i += fine) {
      dot(fx * d - gy * i, gy * d + fx * i)
      dot(fx * d + gy * i, gy * d - fx * i)
    }
  if (S > 3)
    for (const k of [-1, 1])
      for (let d = 0.6; d < 1; d += fine) dot(-fx * d + wx * k * (d - 0.6) * 0.45, -gy * d + wy * k * (d - 0.6) * 0.45)
}

/* How large a swift looks at depth z. */
export const sizeAt = (z) => 98 / (z + 121)

/* The ranges with trees to sit in, and how deep each lies: the middle hills, the cliffs, and the front pine, which is nearer
   than any of the flock, so birds on it are the largest. */
const PERCH = { 2: 70, 3: 30, 4: -18 }

/* How many picture pixels one unit of a swift covers at that size. */
const spanOf = (W, H, near) => ((3 * near ** 1.1 * H) / 280) * clamp(W / 600, 0.62, 1)

/* A swift at rest, drawn at three sizes to match the ones in the air, facing left or right. */
const SITTING = [
  ['.##', '##.', '#..'],
  ['...##', '..##.', '.###.', '.##..', '##...'],
  ['....##.', '...####', '..####.', '.#####.', '.####..', '###....', '#......'],
]

/* Draw one of them on range k, facing left (-1) or right (1). */
const sitter = (s, k, way) => {
  const long = spanOf(s.W, s.H, sizeAt(PERCH[k])) * 1.2,
    rows = SITTING[long < 4 ? 0 : long < 6 ? 1 : 2],
    n = rows.length
  return pad(
    n,
    n,
    (px) =>
      rows.forEach((row, b) =>
        [...row].forEach((c, a) => {
          if (c === '#') px[b * n + (way > 0 ? a : n - 1 - a)] = s.look.birds[Math.min(3, k)]
        }),
      ),
    s.big,
  )
}

/* Draw them for every range, as [left, right]. */
export const sitting = (s) =>
  Object.fromEntries(Object.keys(PERCH).map((k) => [k, [-1, 1].map((way) => sitter(s, +k, way))]))

/* Is this point clear of land? Only range `nearest` and those in front of it count. */
export const open = (s, x, y, nearest = 0) =>
  !s.layers.some(
    (list, k) =>
      k >= nearest &&
      list.some((p) => {
        const i = Math.round((x - p.x + s.sail * SPEED[k]) * p.fine),
          j = Math.round((y - p.y) * p.fine)
        return i >= 0 && i < p.w && j >= 0 && j < p.h && p.t[j * p.w + i] !== CLEAR
      }),
  )

/* Places to sit along the tops of the trees in view on range k, as points that travel with the land. */
export function perches(s, k) {
  const { W, H } = s,
    gone = s.sail * SPEED[k],
    spots = [],
    green = (v) => (v >= LEAF && v < BARK) || (v >= SCRUB && v < SHELL)
  for (const p of s.layers[k])
    for (let i = 2; i < p.w - 2; i += 3 * p.fine) {
      const x = p.x + i / p.fine - gone
      if (x < W * (W > 600 ? 0.5 : 0.3) || x > W * 0.96) continue
      let j = 0
      while (j < p.h && p.t[j * p.w + i] === CLEAR) j++
      const y = p.y + j / p.fine
      if (y >= H * 0.54 || !green(p.t[j * p.w + i]) || !green(p.t[(j + 2 * p.fine) * p.w + i])) continue
      if (!s.quiet[Math.floor(y) * W + Math.round(x)] && open(s, x, y, k + 1)) spots.push({ k, x: p.x + i / p.fine, y })
    }
  return spots
}

/* Now and then, send part of the flock to settle in the trees for a while: the front pine and the cliffs when they are in view,
   and the hills every third time. The birds already flying at that depth go first. They come in one by one and leave almost
   together. */
function settle(s) {
  if (s.t < s.rest) return
  const { birds } = s.flock,
    inView = (ks) => ks.map((k) => perches(s, k)).filter((spots) => spots.length >= 8),
    order = (s.rests ?? 0) % 3 === 2 ? [[2], [4, 3]] : [[4, 3], [2]],
    trees = order.map(inView).find((found) => found.length) ?? []
  if (!trees.length) {
    s.rest = s.t + 1
    return
  }
  s.rests = (s.rests ?? 0) + 1
  const depth = Math.min(3, trees[0][0].k),
    close = [...birds].sort((a, b) => Math.abs(a.layer - depth) - Math.abs(b.layer - depth))
  const r = rng(`${s.seed}/rest`, Math.round(s.t)),
    up = s.t + 17,
    most = birds.length * 0.2,
    chosen = []
  for (let i = 0; i < 90 && chosen.length < most; i++) {
    const spots = trees[(r() * trees.length) | 0],
      p = spots[(r() * spots.length) | 0],
      gap = r() < 0.3 ? 5 : 12
    if (chosen.every((q) => q.k !== p.k || Math.abs(q.x - p.x) >= gap)) chosen.push(p)
  } // a few pairs, the rest scattered
  s.rest = up + 22 + r() * 12
  chosen.forEach((p, i) => {
    close[i].spot = { ...p, down: s.t + r() * 5, up: up + r() * 1.6, way: r() < 0.5 ? -1 : 1 }
  })
}

/* How far a bird has come to its perch: 0 in the flock, 1 sitting. Landing and leaving start only from open sky. */
function landed(s, b, x, y, px, py) {
  const p = b.spot,
    time = clamp(Math.hypot(px - x, py - y) / (s.H * 0.24), 1.2, 4)
  if (p.start === undefined) {
    if (s.t > p.up - 4) {
      b.spot = null
      return 0
    }
    if (s.t < p.down || b.layer !== Math.min(3, p.k) || !open(s, x, y)) return 0
    p.start = s.t
    p.time = time
  }
  if (s.t < p.up) return ease(0, 1, (s.t - p.start) / p.time)
  p.back ??= time
  const left = ease(1, 0, (s.t - p.up) / p.back)
  if (!left) b.spot = null
  return left
}

/* The depths a swift can fly at, as [nearest, farthest]: beyond the hills, among the peaks, and between the cliffs and the
   front pine. The last is for birds on their way to or from that pine, the only ones to pass in front of it. */
const DEPTHS = [null, [76, 124], [34, 76], [-12, 34], [-12, 34]]

/* How the flock's own sky, 360 units wide, sits across the picture: pixels to a unit, and the unit at the left edge. A narrow
   picture shows only the right of it, so the flock is never squeezed. */
export const spread = (W, H) => {
  const u = Math.max(W / 360, (H / 204) * 0.7)
  return { u, from: 360 - W / u }
}

/* The smallest box, [left, top, right, bottom], holding both boxes `a` and `b`. An empty box has its right left of its left. */
export const union = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]

/* Clear what the birds left in an air buffer last time, or all of it the first time, and start its box again. */
function wipe(air) {
  const px = new Uint32Array(air.data.buffer),
    { width } = air,
    [x0, y0, x1, y1] = air.box ?? [0, 0, width - 1, air.height - 1]
  for (let y = y0; y <= y1; y++) px.fill(0, y * width + x0, y * width + x1 + 1)
  air.box = [width, air.height, -1, -1]
  return px
}

/* Copy an air buffer onto its canvas: only the part where birds were or are now, as the rest is clear on both. A canvas that
   has not been drawn by this yet (`held` unset) gets all of it. */
function show(c, air) {
  const [x0, y0, x1, y1] = c.held ? union(c.held, air.box) : [0, 0, air.width - 1, air.height - 1]
  c.held = air.box
  if (x1 >= x0 && y1 >= y0) c.getContext('2d').putImageData(air, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1)
}

/* Paint the swifts. A bird moves between depths only in open sky, and until then keeps the size of the depth it is at, so a
   bird over a cliff is always plainly in front of it and a small far one always goes behind. */
export function birds(s) {
  const { W, H, flock, air } = s,
    { u, from } = spread(W, H),
    v = (H / 204) * 1.02,
    px = air.map(wipe)
  s.sitters = []
  if (s.ready) settle(s)
  for (const [i, b] of (flock?.birds ?? []).entries()) {
    const shown = clamp((painted(s, 'birds') - (i / flock.birds.length) * 0.6) / 0.4, 0, 1), // while the picture is painted in, the birds come last, one after another, each fading in
      inked = shown > 0
    const want = b.spot ? Math.min(3, b.spot.k) : b.z > 76 ? 1 : b.z > 34 ? 2 : 3 // one about to land comes to its tree's depth
    b.layer ??= want
    const aim = clamp(b.z, ...DEPTHS[b.layer])
    b.deep = (b.deep ?? aim) + (aim - (b.deep ?? aim)) * Math.min(1, s.dt * 2)
    const at = flock.seen(b, s.shore / v - 6, b.deep),
      x = (at.x - from) * u,
      y = at.y * v,
      near = sizeAt(b.deep)
    let w = 0,
      X = x,
      Y = y
    if (b.spot) {
      const sx = b.spot.x - s.sail * SPEED[b.spot.k],
        sy = b.spot.y
      w = landed(s, b, x, y, sx, sy)
      X += (sx - x) * w
      Y += (sy - 1 - y) * w
      if (w) b.layer = b.spot.k
      if (w === 1) {
        if (Math.sin(s.t * 0.9 + b.id * 2.4) > 0.97) b.spot.way *= -1
        if (inked && painted(s, b.spot.k) === 1) s.sitters.push(b) // never before the tree it sits on
        b.seen = null
        continue
      }
    }
    b.blocked = !w && b.layer !== want && !open(s, x, y)
    if (!w && b.layer !== want && !b.blocked) b.layer += Math.sign(want - b.layer)
    const pose =
      w && b.seen
        ? {
            ...b,
            vx: X - b.seen[0] + 1e-4,
            vy: Y - b.seen[1],
            vz: 0,
            roll: b.roll * (1 - w),
            flapping: true,
            beat: s.t * 32 + b.id,
          }
        : b
    const size = w ? near + (sizeAt(PERCH[b.layer]) - near) * w : near
    b.seen = [X, Y]
    const ink = s.look.birds[Math.min(3, b.layer)]
    if (inked) swift(s, px[b.layer - 1], air[b.layer - 1].box, pose, X, Y, size, shown < 1 ? ((ink & 0xffffff) | (Math.round(shown * 255) << 24)) >>> 0 : ink)
  }
  s.pads.air ??= air.map((a) => new OffscreenCanvas(W, a.height))
  s.pads.air.forEach((c, i) => show(c, air[i]))
}
