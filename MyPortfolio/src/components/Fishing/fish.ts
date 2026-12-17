/** Paints a fish from a recipe of numbers, in flat dabs of a few bold colours, then bends it so it swims.
 *  Lengths are in body lengths, with the snout at (0, 0), the tail at x = 1 and y pointing down. */

import { noise, rng } from '../Landscape/painter/random.js'

export const WIDE = 156
export const TALL = 84

export type Point = [number, number]
export type Colour = [number, number, number]
/** `n` is the fish's own noise, s runs along the body, t from back (-1) to belly (1), and x, y are its pixels. */
type Noise = ReturnType<typeof noise>
type Marks = (s: number, t: number, n: Noise, x: number, y: number) => string | null

/** A fin sits on the back or belly between two points, has its own two `base` points, or is a fleshy limb with a `root`.
 *  `pair` fins have a twin on the far side, and paddle. `near` ones are drawn over the body. */
type Fin = {
  rays: number
  web?: string[]
  spiny?: number
  spots?: boolean
  pair?: boolean
  near?: boolean
  flap?: number
  late?: number
} & (
  | { on: 'back' | 'belly'; from: number; to: number; tips: Point[] }
  | { base: [Point, Point]; tips: Point[] }
  | { root: Point; to: Point; thick: number; fan: number }
)

export type Species = {
  name: string
  latin: string
  /** Smallest and largest catch in cm, and the largest on record. */
  cm: Point
  most: number
  place: string
  status: string
  home: Point
  /** Where it lives, as [longitude, latitude, radius] in degrees; at sea rather than on land if `sea`. */
  range: [number, number, number][]
  sea?: boolean
  about: string
  source: string
  /** How often it bites by day and by night, and how hard it pulls, 0 to 1. */
  odds: Point
  fight: number
  px: number
  end?: number
  reach: number
  sit?: number
  pace: number
  paddle: number
  sway: number
  top: Point[]
  bottom: Point[]
  head: number
  eye: Point
  mouth: Point[]
  back: string[]
  rear?: string[]
  turns?: number
  scale?: number
  bands: number[]
  under: string
  spot?: string
  web: string[]
  cheek: string[]
  lip: string
  iris: string
  pupil: string
  marks?: Marks
  fins: Fin[]
}

/** One particular fish. */
export type Fish = Species & { seed: number; size: number; stout: number; long: number; beat: number }
/** A fin's pixel at rest: x, y, where its ray starts, how far out it is, which ray it is on, its colour. */
type Dot = [number, number, Point, number, number, Colour]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as Colour
export const mix = (a: Colour, b: Colour, t: number) => a.map((v, i) => lerp(v, b[i], t)) as Colour

/** Smooth curve through [x, y] points: give it 0..1 and it returns the point that far along. */
function curve(pts: Point[]) {
  return (t: number) => {
    const f = clamp(t) * (pts.length - 1),
      k = Math.min(pts.length - 2, Math.floor(f)),
      u = f - k,
      p = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]]
    return [0, 1].map(
      (i) =>
        0.5 *
        (2 * p[1][i] +
          (p[2][i] - p[0][i]) * u +
          (2 * p[0][i] - 5 * p[1][i] + 4 * p[2][i] - p[3][i]) * u * u +
          (3 * p[1][i] - p[0][i] - 3 * p[2][i] + p[3][i]) * u * u * u),
    ) as Point
  }
}

/** The same curve read as a height: give it x and it returns y. */
function profile(pts: Point[]) {
  const at = curve(pts),
    line = Array.from({ length: 401 }, (_, i) => at(i / 400))
  let k = 0
  return (x: number) => {
    if (x < line[k][0]) k = 0
    while (k < 399 && line[k + 1][0] < x) k++
    const [a, b] = [line[k], line[k + 1]]
    return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1)))
  }
}

/** One particular fish of a species: its size, build and markings all come from the seed. */
export function hatch(species: Species, seed: number): Fish {
  const r = rng(seed, species.name),
    size = (r() + r() + r()) / 3
  return {
    ...species,
    seed,
    size: Math.round(lerp(...species.cm, size)),
    stout: lerp(0.93, 1.08, r()),
    long: species.px * 0.75 * lerp(0.9, 1, size),
    beat: r() * 6,
  }
}

/** Set a fish up once, and get back a function that draws it at any moment in its swim. */
export function painter(fish: Fish) {
  const L = fish.long,
    end = fish.end ?? 1,
    n = noise(`${fish.name}/${fish.seed}`),
    left = Math.round((WIDE - L * (fish.reach ?? 1.2)) / 2),
    mid = Math.round(TALL * (fish.sit ?? 0.5)),
    top = profile(fish.top.map(([x, y]) => [x, y * fish.stout])),
    bottom = profile(fish.bottom.map(([x, y]) => [x, y * fish.stout])),
    back = fish.back.map(rgb),
    rear = fish.rear?.map(rgb),
    web = fish.web.map(rgb),
    flat = new Float32Array(WIDE * TALL * 4)

  /* Put one pixel on the flat, unbent fish. */
  let layer = 1 // which part is being drawn: nearer parts have higher numbers
  const dot = (x: number, y: number, c: Colour, root = false) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= WIDE || y >= TALL) return
    const i = (y * WIDE + x) * 4
    flat[i] = c[0]
    flat[i + 1] = c[1]
    flat[i + 2] = c[2]
    flat[i + 3] = layer + (root ? 0.5 : 0) // the half marks where a fin is attached
  }

  /* Is this spot on the dark edge of a scale? They lie in rows like roof tiles. */
  const edged = (x: number, y: number, g: number) => {
    const row = Math.floor(y / (g * 0.6)),
      v = y / (g * 0.6) - row - 0.5,
      u = x / g + (row & 1) * 0.5 + v * v * 1.2
    return u - Math.floor(u) > 1 - 1.3 / g
  }

  /* Colour of the skin at one spot: s along the body, t from the back (-1) to the belly (1). The colours run in bands
     from back to belly. Their edges wander, and dabs drawn out along the body slip one band up or down. */
  const skin = (x: number, y: number, s: number, t: number) => {
    const wander = (n.fbm(x / 15, y / 6, 3, 3) - 0.45) * 0.5,
      dab = n.n(x / 7, y * 0.5, 8),
      gill = fish.head - t * t * 0.045 + (t < 0 ? t * 0.03 : 0),
      d = (s - gill) * L,
      mark = fish.marks?.(s, t, n, x, y)
    if (d > -0.5 && d < 1.3 && Math.abs(t) < 0.85) return back[t < 0.1 ? 0 : 1]
    if (d > -3 && d <= -0.5 && t > -0.45 && t < 0.75) return rgb(fish.cheek[0])
    if (mark) return rgb(mark)
    if (d < 0 && t > -0.4 && n.n(x / 4, y / 2.5, 12) > 0.6) return rgb(fish.cheek[1])
    let k = fish.bands.findIndex((b) => t + wander < b)
    if (k < 0) k = fish.bands.length
    k += dab > 0.76 ? -1 : dab < 0.24 ? 1 : 0
    const turns = fish.turns ?? 1,
      turned = rear && s + (n.fbm(x / 9, y / 3, 5, 2) - 0.4) * 0.5 > turns
    if (d > 0 && fish.scale && Math.abs(t) < 0.8 && edged(x, y, fish.scale)) {
      if (rear && n.n(x / 9, y / 4, 17) < (s - turns + 0.28) * 4) return rear[Math.max(0, Math.min(rear.length - 1, k) - 1)]
      k -= 1
    }
    const tones = turned ? rear : back
    return tones[clamp(k, 0, tones.length - 1)]
  }

  /* The body never changes, so its pixels are worked out once. Lone specks join the colour around them, as a person
     placing pixels would do. */
  const body: [number, number, Colour][] = [],
    at = new Map<number, [number, number, Colour]>(),
    key = (x: number, y: number) => x * 1000 + y
  for (let x = 0; x <= L * end; x++) {
    const a = Math.round(top(x / L) * L),
      b = Math.round(bottom(x / L) * L)
    for (let y = a; y <= b; y++) {
      const t = clamp((y - (a + b) / 2) / Math.max((b - a) / 2, 0.5), -1, 1),
        rim = y === b && n.n(x / 4, 5) > 0.3 ? rgb(fish.under) : y === a && n.n(x / 4, 9) > 0.25 ? back[0] : null
      at.set(key(x, y), [x, y, rim ?? skin(x, y, x / L, t)])
    }
  }
  for (const [x, y, c] of at.values()) {
    const near = [at.get(key(x - 1, y)), at.get(key(x + 1, y)), at.get(key(x, y - 1)), at.get(key(x, y + 1))].filter((p) => p !== undefined),
      same = near.some((p) => p[2].join() === c.join())
    body.push([x, y, same || !near.length ? c : near[0][2]])
  }

  /* Mouth, with a pale lip under it, then the eye: a coloured ring under a dark lid, a dark pupil and one bright pixel. */
  const lips = curve(fish.mouth)
  for (let i = 0; i <= 30; i++) {
    const [x, y] = lips(i / 30)
    if (i < 26) body.push([x * L, y * L + 1, rgb(fish.lip)])
  }
  for (let i = 0; i <= 30; i++) {
    const [x, y] = lips(i / 30)
    body.push([x * L, y * L, back[0]])
  }
  const [ex, ey] = [Math.round(fish.eye[0] * L), Math.round(fish.eye[1] * L)]
  for (let y = -2; y <= 2; y++)
    for (let x = -2; x <= 2; x++) {
      const d = Math.hypot(x, y)
      if (d < 2.5) body.push([ex + x, ey + y, d < 1.5 ? rgb(fish.pupil) : y < 0 ? back[1] : rgb(fish.iris)])
    }
  body.push([ex, ey - 1, [255, 255, 245]])

  /* A fin is a fan of rays, each running from the base to the tip edge. Returns its pixels at rest:
     [x, y, where its ray starts, how far out it is (0 to 1), which ray it is on (0 to 1), colour]. */
  const fan = (fin: Fin, from: Point, to: Point, tips: Point[], seat?: (q: number) => Point): Dot[] => {
    const edge = curve(tips),
      m = fin.rays ?? 6,
      own = fin.web?.map(rgb) ?? web,
      far = Math.max(...tips.map(([x, y]) => Math.hypot(x - from[0], y - from[1]))) * L,
      wide = tips.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - tips[i - 1][0], p[1] - tips[i - 1][1]) : 0), 0) * L,
      I = Math.ceil(wide * 2) + 8,
      R = Math.ceil(far * 1.6) + 2,
      found: Dot[] = []
    for (let i = 0; i <= I; i++) {
      const q = i / I,
        tip = edge(q),
        base: Point = seat ? seat(q) : [lerp(from[0], to[0], q), lerp(from[1], to[1], q)],
        ray = Math.abs(((q * m) % 1) - 0.5) * 2,
        cut = fin.spiny ? 1 - fin.spiny * (1 - ray) ** 0.8 : 1 - 0.06 * (1 - ray)
      for (let j = 0; j <= R; j++) {
        const r = (j / R) * cut,
          f = q * m + (n.n(q * 5, r * 2.5, 4) - 0.5) * 0.45,
          band = Math.floor((f - Math.floor(f)) * 2),
          skip = n.n(r * far * 0.16, Math.floor(f * 2) * 3.7, 6)
        let c = own[band]
        if (skip > 0.72) c = own[2]
        if (r < 0.16 && !('root' in fin)) c = own[0]
        if (fin.spots && fish.spot) {
          const row = Math.floor((r * far) / 6),
            w = (q * wide) / 7 + (row & 1) * 0.5
          c = r > 0.15 && (r * far) % 6 < 3 && w - Math.floor(w) < 0.45 ? rgb(fish.spot) : web[band + 1]
        }
        found.push([lerp(base[0], tip[0], r), lerp(base[1], tip[1], r), base, r, q, c])
      }
    }
    return found
  }

  /* A fleshy limb with a fan at its end, as on a coelacanth. */
  const limb = (fin: Extract<Fin, { root: Point }>) => {
    const [x0, y0] = fin.root,
      a = Math.atan2(fin.to[1] - y0, fin.to[0] - x0),
      len = Math.hypot(fin.to[0] - x0, fin.to[1] - y0),
      around = (w: number, r: number): Point => [fin.to[0] + Math.cos(a + w) * r, fin.to[1] + Math.sin(a + w) * r],
      b = fin.fan,
      w = fin.thick,
      stalk = 0.4, // how far out the fan begins
      found = fan(fin, around(-2.5, w * 1.5), around(2.5, w * 1.5), [
        around(-1.3, b * 0.32), around(-0.6, b * 0.65), around(-0.22, b * 1.05),
        around(0.1, b * 1.2), around(0.5, b * 0.8), around(1.3, b * 0.32),
      ]).map(([x, y, , r, q, c]): Dot => [x, y, fin.root, stalk + r * (1 - stalk), q, c])
    for (let i = 0; i <= 60; i++)
      for (let k = -20; k <= 20; k++) {
        const u = i / 60,
          v = k / 20,
          th = w * lerp(1.3, 0.7, u) * Math.sqrt(Math.min(1, u * 4 + 0.15)) * (u > 0.85 ? Math.sqrt(1 - ((u - 0.85) / 0.15) ** 2 * 0.9) : 1),
          x = x0 + Math.cos(a) * len * u - Math.sin(a) * v * th,
          y = y0 + Math.sin(a) * len * u + Math.cos(a) * v * th,
          m = fish.marks?.(x, v * 0.5, n, Math.round(x * L), Math.round(y * L))
        if (fin.pair && u < 0.15 + n.n(x * L * 0.4, y * L * 0.8, 19) * 0.3) continue // a ragged start, so it blends into the skin
        found.push([x, y, fin.root, u * stalk, 0.5, m && Math.abs(v) < 0.7 ? rgb(m) : back[v * Math.cos(a) > 0.3 ? 0 : v * Math.cos(a) > -0.4 ? 1 : 2]])
      }
    return found
  }

  /* Work a fin out once: where it meets the body, then its pixels, keeping just enough that it can turn without holes. */
  const build = (fin: Fin) => {
    let all: Dot[]
    if ('root' in fin) all = limb(fin)
    else {
      const on = 'on' in fin ? fin : null,
        edge = on?.on === 'back' ? top : bottom,
        inset = on?.on === 'back' ? 0.012 : -0.012,
        seat = on
          ? (q: number): Point => [lerp(on.from, on.to, q), edge(lerp(on.from, on.to, q)) + inset]
          : undefined,
        [from, to] = 'base' in fin ? fin.base : [seat!(0), seat!(1)]
      all = fan(fin, from, to, fin.tips, seat)
      if (fin.pair) all = all.map(([x, y, , r, q, c]) => [x, y, from, r, q, c])
    }
    const kept = new Map(all.map((p) => [Math.round(p[0] * L * 2.6) * 4096 + Math.round(p[1] * L * 2.6), p]))
    return { ...fin, paddles: fin.pair || 'root' in fin, dots: [...kept.values()].map((p) => [...p, mix(p[5], web[0], 0.75)] as const) }
  }
  const fins = fish.fins.map(build)

  /* Draw one fin; `far` is the one on the side of the fish facing away. The base leads and the tip trails after it, so
     the fin curls. A paddling fin pushes quickly, eases back, and spreads as it pushes; the rest ripple from front to back. */
  const place = (fin: ReturnType<typeof build>, beat: number, far: boolean) => {
    const { paddles } = fin,
      swing = fin.flap ?? (fin.spiny ? 0.1 : 0.2),
      b = beat + (fin.late ?? 0) + (far ? Math.PI * 0.8 : 0),
      push = b + Math.sin(b) * 0.45,
      open = Math.sin(push + 0.9) * 0.2
    for (const [x, y, [px, py], r, q, near, dim] of fin.dots) {
      const trail = paddles ? push - r * 1.8 - q * 0.6 : b - q * 3.2 - r * 1.7,
        turn = paddles ? swing * (Math.sin(push) * 0.5 + Math.sin(trail) * r) + (q - 0.5) * open * r : swing * Math.sin(trail) * r,
        reach = 1 - (paddles ? 0.1 : 0.06) * r * (1 + Math.cos(trail)),
        cos = 1 - (turn * turn) / 2,
        u = (x - px) * reach,
        v = (y - py) * reach
      dot(left + (px + (far ? 0.03 : 0) + u * cos - v * turn) * L, mid + (py + u * turn + v * cos) * L, far ? dim : near, r < 0.34)
    }
  }

  const line = mix(back[0], [0, 0, 0], 0.35),
    part = new Uint8Array(WIDE * TALL),
    around = [-1, 1, -WIDE, WIDE]

  /* A bending fin can open pinholes: fill any pixel with the same nearer part on both sides. */
  const mend = () => {
    for (let i = WIDE; i < WIDE * (TALL - 1); i++)
      for (const step of [1, WIDE]) {
        const side = Math.floor(flat[(i - step) * 4 + 3])
        if (side > Math.floor(flat[i * 4 + 3]) && side !== 3 && side === Math.floor(flat[(i + step) * 4 + 3])) flat.copyWithin(i * 4, (i - step) * 4, (i - step) * 4 + 4)
      }
  }

  /* Draw a line round the fish, and where a fin passes in front of something. There is none where a fin joins the body.
     Parts are doubled here, so an odd number is the attached end of a fin, 4 and 5 grow out of the body, and 6 is the body. */
  const trace = (out: Uint8ClampedArray, line: Colour) => {
    const over = (front: number, behind: number) => front >> 1 > behind >> 1 && !(behind >> 1 === 2 && front === 6) && !(behind === 6 && front & 1)
    for (let i = WIDE; i < WIDE * (TALL - 1); i++) if (around.some((a) => over(part[i + a], part[i]))) out.set([...line, 255], i * 4)
  }

  /** Draw the fish at this moment into RGBA bytes, fins moving but body straight, with a line round it in a dark shade of
   *  its own colour. */
  const paint = (time: number, out: Uint8ClampedArray) => {
    const beat = time * fish.paddle + Math.sin(time * 0.8) * 0.5 + fish.beat // never quite regular
    flat.fill(0)
    layer = 1
    fins.filter((f) => f.pair).forEach((f) => place(f, beat, true))
    layer = 2
    fins.filter((f) => !f.near).forEach((f) => place(f, beat, false))
    layer = 3
    for (const [x, y, c] of body) dot(left + x, mid + y, c)
    fins.filter((f) => f.near).forEach((f) => {
      layer++
      place(f, beat, false)
    })
    mend()

    out.set(flat)
    for (let i = 0; i < part.length; i++) {
      part[i] = flat[i * 4 + 3] * 2
      if (part[i]) out[i * 4 + 3] = 255
    }
    trace(out, line)
  }

  /** A swimming fish bends side to side, so from here its tail looks shorter as it swings toward or away from you.
   *  This is how it bends at this moment: where each column of the drawing goes, as its left edge and how far up it moves.
   *  These are fractions of a pixel, so the swimming stays smooth however coarse the drawing is. */
  const bend = (time: number): Point[] => {
    const w = time * fish.pace + fish.beat
    let x = 0
    return Array.from({ length: WIDE + 1 }, (_, col) => {
      const s = (col - left) / L,
        grow = fish.sway * (0.12 + Math.max(0, s) ** 2),
        slope = clamp(Math.cos(s * 5.2 - w) * grow * 5.2, -0.85, 0.85),
        at: Point = [x, Math.sin(s * 5.2 - w) * grow * L * 0.22 + Math.sin(time * 1.1)]
      x += col < left ? 1 : Math.sqrt(1 - slope * slope)
      return at
    })
  }

  return { paint, bend }
}
