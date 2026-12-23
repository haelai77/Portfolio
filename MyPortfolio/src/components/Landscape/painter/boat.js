/* The boat: a small junk with a Welsh dragon's head for a bow, two flags, and a robot fishing off the stern. It is drawn once
   for each step of the flags' ripple. Materials and tones are the same as the land's, plus the colours below. */

import { BARK, CLEAR, SAIL, SCRUB, clamp, cut } from './materials.js'

export const SHELL = SCRUB + 16,
  HUES = {
    o: SHELL,
    s: SHELL + 1,
    e: SHELL + 2,
    h: SHELL + 3,
    H: SHELL + 4,
    w: SHELL + 5,
    G: SHELL + 6,
    r: SHELL + 7,
    d: SHELL + 8,
    g: SHELL + 9,
    b: SHELL + 10,
    f: SHELL + 12, // the red of the flags, in a fold
    R: SHELL + 11, // the dragon at the bow, apart from the red of the flags and the scarf
    charcoal: SHELL + 13, // what the climbers wear
    yellow: SHELL + 14,
    yellowShade: SHELL + 15,
    pink: SHELL + 16,
    pinkShade: SHELL + 17,
    k: 15,
    v: 15,
    m: SAIL + 2,
  }

/* A robot in a straw hat. h hat, H its shade, v visor, e its glow, o casing, s its shade, r scarf, k outline. It sits on the rim with its legs over the stern. */
const ROBOT = [
  '........hh.......',
  '......hhhhhh.....',
  '....hhhhhhhhHH...',
  '...HHHHHHHHHHHH..',
  '.....kkkkkkkk....',
  '.....kvvvvvosk...',
  '.....kevevvosk...',
  '.....kvvvvvosk...',
  '......kkkkkkk....',
  '......rrrrrrrrr..',
  '......koooossk.r.',
  '...kkkkoooossk...',
  '..koooookoossk...',
  '...kkkkkooossk...',
  '.......kooossk...',
  '..kkkkkoooossk...',
  '.koooooooossk....',
  '.kookkooookkk....',
  '.kook.kook.......',
  '.kook.kook.......',
  '.kook.kook.......',
  'koookkoook.......',
  '.kkk..kkk........',
]

/* The red dragon of Wales, facing the mast. */
const DRAGON = [
  '......r........',
  'rr...rrr...rrr.',
  '.r..rrrr..rrrrr',
  '.rr.rrrrrrrr...',
  '..rrrrrrrrrr.rr',
  '...rrrrrrrrrrr.',
  '..rrr.rr.rr....',
  '..r...r...rr...',
  '.rr..rr........',
]

/* The same robot and dragon redrawn for small screens, where the boat is too small to carry the full ones. */
const ROBOT_SMALL = [
  '....hhh....',
  '..hhhhhHH..',
  '.HHHHHHHHH.',
  '...vvvvok..',
  '...evevok..',
  '...vvvvok..',
  '...rrrrrr..',
  '..kooooskr.',
  '.ooooooosk.',
  '.kkkooossk.',
  '..koooossk.',
  'koooooosk..',
  'kookkook...',
  'kok.kok....',
  'kok.kok....',
  'ook.ook....',
]

const DRAGON_SMALL = [
  '.....r.......',
  'rr..rrr...rr.',
  '.r.rrrr..rrrr',
  '.rrrrrrrrrr..',
  '..rrrrrrrrrr.',
  '..rr.rr.rr..r',
  '..r..r...r...',
  '.rr.rr..rr...',
]

/* The deckhouse: a thatched roof with upturned ends, timber walls (m), lit windows (g), and a doorway facing the robot. */
const HOUSE = [
  'h......................h',
  'hhh..hhhhhhhhhhhhhh..hhh',
  '.hhhhhhhhhhhhhhhhhhhhhh.',
  '..hHHhHHhHHhHHhHHhHHhH..',
  '...HHHHHHHHHHHHHHHHHH...',
  '....kkkkkkkkkkkkkkkk....',
  '....kvvvkmggmggmggmk....',
  '....kvvvkmggmggmggmk....',
  '....kvvvkmmmmmmmmmmk....',
  '....kvvvkmmmmmmmmmmk....',
  '....kvvvkmmmmmmmmmmk....',
]

const HOUSE_SMALL = [
  'h..............h',
  'hhh.hhhhhhhh.hhh',
  '.hhhhhhhhhhhhhh.',
  '..HHHHHHHHHHHH..',
  '...kkkkkkkkkk...',
  '...kvvkggkggk...',
  '...kvvkmmmmmk...',
  '...kvvkmmmmmk...',
]

/* What each pixel of a flag is, a counted from the mast and b from the top: Wales is white over green with the dragon across
   both, China is red with one large star and four small ones. */
const wales = (a, b) => (DRAGON[b - 1]?.[16 - a] === 'r' ? HUES.r : b < 6 ? HUES.w : HUES.G)

/* The Welsh flag for small screens. */
const walesSmall = (a, b) => (DRAGON_SMALL[b - 1]?.[13 - a] === 'r' ? HUES.r : b < 5 ? HUES.w : HUES.G)

/* The Chinese flag. */
const china = (a, b) => (['....g..', '..g...g', '.ggg...', '..g...g', '....g..'][b - 1]?.[a] === 'g' ? HUES.g : HUES.r)

const HULL = 200 // stands in for the hull until it is planked
const WAVES = 8 // pictures in one ripple of the flags

/* Draw the boat for a W x H view, its middle at x and the waterline at `water`. Its size s is a little under half the height
   of the great sail. It moves right if it must, so the rod and line behind it fit in the view. Returns one picture for each
   step of the ripple,
   with the points where the `float`, the `stern` and the `bow` meet the water, where the deck is clear in `front` of the
   robot, and the fishing `tackle`, for drawing it live. */
export function launch(n, W, H, x, water, s) {
  x = Math.max(x, s * 1.82 + (s < 21 ? 17 : 26) + 8) // how far behind the middle the float trails, and a little room
  const t = new Uint8Array(W * H).fill(CLEAR),
    deck = water - Math.round(s * 0.07), // low in the water, as a loaded junk sits
    X = (a) => x + a * s,
    Y = (b) => deck + b * s,
    dot = (a, b, v, to = t) => {
      a = Math.round(a)
      b = Math.round(b)
      if (a >= 0 && a < W && b >= 0 && b < H) to[b * W + a] = v
    }
  const g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true })
  g.lineJoin = g.lineCap = 'round'
  /* Lay whatever was just traced into the picture as one flat colour, looking only where the hull is. */
  const left0 = Math.max(0, Math.floor(X(-2))),
    top0 = Math.max(0, Math.floor(Y(-1))),
    wide = Math.min(W - left0, Math.ceil(s * 4)),
    tall = Math.min(H - top0, Math.ceil(s * 1.5))
  const lay = (v) => {
    const d = g.getImageData(left0, top0, wide, tall).data
    for (let b = 0, o = 3; b < tall; b++)
      for (let a = 0; a < wide; a++, o += 4) if (d[o] > 120) t[(top0 + b) * W + left0 + a] = v
    g.clearRect(0, 0, W, H)
  }
  const shape = (v, from, ...curves) => {
    g.beginPath()
    g.moveTo(X(from[0]), Y(from[1]))
    for (const c of curves)
      c.length === 4 ? g.quadraticCurveTo(X(c[0]), Y(c[1]), X(c[2]), Y(c[3])) : g.lineTo(X(c[0]), Y(c[1]))
    g.fill()
    lay(v)
  }
  const line = (v, w, from, ...curves) => {
    g.lineWidth = w
    g.beginPath()
    g.moveTo(X(from[0]), Y(from[1]))
    for (const c of curves)
      c.length === 4 ? g.quadraticCurveTo(X(c[0]), Y(c[1]), X(c[2]), Y(c[3])) : g.lineTo(X(c[0]), Y(c[1]))
    g.stroke()
    lay(v)
  }
  const sprite = (rows, left, top) =>
    rows.forEach((row, b) =>
      [...row].forEach((c, a) => {
        if (c !== '.') dot(left + a, top + b, HUES[c] ?? c)
      }),
    )
  rig(t, W, H, n, X(-0.3), Y(-0.5), s * 1.02, s * 0.6, 5, 1.5)
  rig(t, W, H, n, X(0.94), Y(-0.56), s * 2.1, s * 1.14, 9, 1.34)
  const small = s < 21,
    robot = small ? ROBOT_SMALL : ROBOT,
    house = small ? HOUSE_SMALL : HOUSE
  /* A rope between two points, hanging by `sag`, behind whatever is already there. */
  const rope = ([a, b], [c, d], sag) => {
    const long = Math.hypot(c - a, d - b) * s
    for (let i = 0; i <= long; i++) {
      const u = i / long,
        x = Math.round(X(a + (c - a) * u)),
        y = Math.round(Y(b + (d - b) * u + sag * u * (1 - u)))
      if (t[y * W + x] === CLEAR) dot(x, y, BARK + 3)
    }
  }
  if (!small) {
    rope([0.96, -2.75], [1.5, -1.62], 0.1)
    rope([0.92, -2.75], [-0.28, -1.95], 0.3)
    rope([-0.32, -1.9], [-1.6, -0.7], 0.35)
    rope([-0.1, -1.3], [-0.24, -0.4], 0)
    rope([-0.86, -0.95], [-1.2, -0.45], 0.1)
  }
  sprite(weathered(house, n), Math.round(X(0.33) - house[0].length / 2), Math.round(Y(-0.33)) - house.length + 1)
  // hull: one sweep from a raised stern to the dragon's neck
  shape(
    HULL,
    [-1.74, -0.68],
    [-1.3, -0.34, -0.6, -0.3],
    [0.5, -0.28],
    [1.14, -0.3, 1.42, -0.66],
    [1.78, -0.42],
    [1.84, 0.12, 0.96, 0.21],
    [0.1, 0.3, -0.7, 0.26],
    [-1.46, 0.2, -1.74, -0.68],
  )
  plank(t, W, H, n, water, s)
  line(
    HUES.d,
    Math.max(1, s * 0.05),
    [-1.7, -0.65],
    [-1.28, -0.33, -0.6, -0.29],
    [0.5, -0.27],
    [1.12, -0.29, 1.34, -0.52],
  )
  line(HUES.b, 1, [-1.68, -0.68], [-1.28, -0.36, -0.6, -0.32], [0.5, -0.3], [1.1, -0.32, 1.28, -0.5]) // the rail catches the light
  dragon(t, W, H, X(1.2), Y(-0.12), s)
  // the robot, its rod bending out behind, and the line trailing back from its tip into the water, with a float where it goes in
  const left = Math.round(X(small ? -1.6 : -1.7)),
    top = Math.round(Y(small ? -0.5 : -0.52)) - (small ? 11 : 17),
    hand = top + (small ? 8 : 12),
    reach = small ? 14 : 22,
    lift = small ? 9 : 14,
    tip = hand - lift,
    gear = [] // the pixels of the rod, line and float
  const tie = (a, b, v) => {
    dot(a, b, v)
    gear.push([Math.round(a), Math.round(b), v])
  }
  for (let i = 0; i <= reach; i++) tie(left - i, hand - lift * Math.sin(((i / reach) * Math.PI) / 2), 14)
  const drop = water - tip,
    trail = (b) => left - reach - drop * 0.2 * Math.max(0, (b - tip) / drop) ** 1.4,
    float = Math.round(trail(water)),
    bobber = [HUES.w, HUES.r, HUES.r, HUES.d]
  for (let b = tip + 1; b <= water; b++) tie(trail(b), b, 12)
  bobber.forEach((v, i) => {
    tie(float, water + i - 3, v)
    tie(float + 1, water + i - 3, v)
  })
  sprite(robot, left - 1, top)
  const tackle = { hand: [left, hand], reach, lift, float: bobber, pixels: gear.filter(([a, b, v]) => t[b * W + a] === v) }
  return Array.from({ length: WAVES }, (_, i) => {
    const p = t.slice(),
      phase = (i / WAVES) * Math.PI * 2
    flag(
      p,
      W,
      H,
      Math.round(X(0.94)),
      Math.round(Y(-0.56) - s * 2.1 * 1.34),
      ...(small ? [15, 10, walesSmall] : [19, 12, wales]),
      phase,
    )
    flag(
      p,
      W,
      H,
      Math.round(X(-0.3)),
      Math.round(Y(-0.5) - s * 1.02 * 1.5),
      ...(small ? [11, 7, china] : [13, 9, china]),
      phase + 2,
    )
    return { ...cut(p, W, H, 0, false), float, tackle, stern: X(-1.2), bow: X(1.5), mid: x, size: s, front: left + robot[0].length, hat: [left + robot[0].length / 2 - 1, top] }
  })
}

/* The deckhouse with its thatch laid unevenly and its walls in upright boards. */
const weathered = (house, n) =>
  house.map((row, b) =>
    [...row].map((c, a) => {
      const grain = n(a * 0.9 + 3, b * 0.35, 77)
      if (c === 'h') return b && grain < 0.4 ? 'H' : c
      if (c === 'H') return grain > 0.62 ? 'h' : c
      if (c === 'm') return BARK + (a % 3 ? 7 + Math.round(grain * 3) : 3)
      return c === 'k' ? BARK + 1 : c
    }),
  )

/* Plank the hull: long boards that follow its curve, butted here and there, worn pale on top, and dark with wet and weed
   toward the `water`. */
function plank(t, W, H, n, water, s) {
  const rows = s < 21 ? 4 : 6,
    end = t.reduce((x, v, o) => (v === HULL ? Math.min(x, o % W) : x), W) // where the stern is
  for (let x = end; x < W; x++) {
    let top = 0,
      foot = H - 1
    while (top < H && t[top * W + x] !== HULL) top++
    while (foot > top && t[foot * W + x] !== HULL) foot--
    const deep = (foot - top + 1) / rows, // of one board
      along = (x - end) / s
    for (let y = top; y <= foot; y++) {
      const o = y * W + x
      if (t[o] !== HULL) continue
      const row = Math.floor((y - top) / deep),
        down = y - top - row * deep,
        run = along * 0.9 + row * 0.37, // counts boards along the row
        board = n(Math.floor(run + 0.5) * 5.1, row * 3.3, 81) - 0.5,
        grain = n(x * 0.13, y * 1.1, 82) - 0.5,
        wet = clamp(1 - (water - y) / (s * 0.2), 0, 1),
        tone = 8.6 - ((y - top) / deep / rows) * 4.5 + along * 0.7 + board * 4 + grain * 3.2 - wet * 3.5
      if (wet > 0.35 && n(x * 0.22, y * 0.5, 83) > 0.62) t[o] = SCRUB + 3 + Math.round(wet * 2)
      else if (down < 1) t[o] = BARK + clamp(Math.round(tone - 5), 0, 3)
      else if (Math.abs((run % 1) - 0.5) * s < 0.6) t[o] = BARK + 1
      else t[o] = BARK + clamp(Math.round(tone + (down < 2 ? 1.8 : 0)), 1, 13)
    }
  }
}

/* The Welsh dragon at the bow: the hull's own timber rises from (x, y) in an S and turns to scales on the way up, spiked
   down the back, then a long horned head with its jaws open and a barbed tongue. */
function dragon(t, W, H, x, y, s) {
  const { R: red, b: lit, d: dim, g: gold, h: bone, H: horn, w: white } = HUES,
    head = s * 0.8,
    dot = (a, b, v) => {
      const X = Math.round(a),
        Y = Math.round(b)
      if (X >= 0 && X < W && Y >= 0 && Y < H) t[Y * W + X] = v
    }
  /* Fill a polygon of the head, given in units of `head` from (ox, oy); `v` is a colour, or a function of the point. */
  const fill = (ox, oy, pts, v) => {
    const xs = pts.map((p) => p[0]),
      ys = pts.map((p) => p[1])
    for (let Y = Math.floor(oy + Math.min(...ys) * head); Y <= oy + Math.max(...ys) * head; Y++)
      for (let X = Math.floor(ox + Math.min(...xs) * head); X <= ox + Math.max(...xs) * head; X++) {
        const a = (X + 0.5 - ox) / head,
          b = (Y + 0.5 - oy) / head
        let inside = false
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [p, q] = pts[i],
            [c, d] = pts[j]
          if (q > b !== d > b && a < ((c - p) * (b - q)) / (d - q) + p) inside = !inside
        }
        if (inside) dot(X, Y, typeof v === 'function' ? v(a, b) : v)
      }
  }
  /* A tapering horn or spike, bent through its middle point. */
  const spike = (ox, oy, [a, b], [c, d], [e, f], wide, v, under, z = s) => {
    for (let q = 0; q <= 1; q += 0.5 / z) {
      const u = 1 - q,
        X = ox + (u * u * a + 2 * u * q * c + q * q * e) * z,
        Y = oy + (u * u * b + 2 * u * q * d + q * q * f) * z,
        half = (wide * z * u ** 0.8) / 2
      for (let k = -half; k <= half; k += 0.5) dot(X, Y + k, k > half * 0.2 ? under : v)
    }
  }
  const path = (f) => {
      const u = 1 - f,
        p = [
          [0, 0],
          [0.95, -0.18],
          [-0.05, -0.82],
          [0.36, -1.36],
        ],
        w = [u ** 3, 3 * u * u * f, 3 * u * f * f, f ** 3]
      return [0, 1].map((i) => p.reduce((sum, q, k) => sum + q[i] * w[k], 0))
    },
    across = (f) => {
      const [a, b] = path(Math.max(0, f - 0.01)),
        [c, d] = path(Math.min(1, f + 0.01)),
        l = Math.hypot(c - a, d - b)
      return [-(d - b) / l, (c - a) / l]
    },
    girth = (f) => 0.25 - 0.13 * f ** 0.7
  for (const f of [0.46, 0.57, 0.68, 0.79, 0.9]) {
    const [a, b] = path(f),
      [c, d] = across(f),
      k = girth(f),
      long = 0.13 + f * 0.07
    spike(
      x,
      y,
      [a - c * k * 0.7, b - d * k * 0.7],
      [a - c * (k + long * 0.5) - 0.02, b - d * (k + long * 0.5)],
      [a - c * (k + long) - 0.05, b - d * (k + long) - 0.1],
      0.12,
      dim,
      dim,
    )
  }
  for (let f = 0.12; f <= 1; f += 0.3 / s) {
    const [a, b] = path(f),
      [c, d] = across(f),
      k = girth(f)
    for (let q = -1; q <= 1; q += 0.4 / (k * s)) {
      const row = (f * 1.75 * s) / 3.4 + Math.abs(q + 0.1) * 0.9,
        edge = row % 1 < 0.3,
        carved =
          ((row | 0) * 3.4) / (1.75 * s) +
          (((Math.floor(row) * 5 + Math.floor(q * 2.5 + 9) * 3) % 4) - 1.5) * (s < 21 ? 0.015 : 0.05)
      const seam = Math.abs(q - 0.1) < 0.1 || Math.abs(q - 0.62) < 0.1,
        wood = q < -0.72 ? dim : BARK + (seam ? 1 : q > 0.3 ? 8 : 5),
        stain = edge ? BARK + 1 : dim,
        scales = q < -0.45 ? dim : edge ? dim : q > 0.5 ? lit : red
      dot(
        x + (a + c * k * q) * s,
        y + (b + d * k * q) * s,
        carved < 0.3
          ? wood
          : carved < 0.44
            ? stain
            : carved < 0.56 && q < 0.3
              ? edge
                ? BARK + 1
                : q < -0.2
                  ? dim
                  : red
              : scales,
      )
    }
  } // hull planks run up into the neck, then scales are cut into them, stained, and at last painted
  const hx = x + 0.4 * s,
    hy = y - 1.4 * s,
    part = (pts, v) => fill(hx, hy, pts, v),
    thorn = (...args) => spike(hx, hy, ...args, head)
  thorn([-0.1, 0.2], [-0.26, 0.28], [-0.4, 0.42], 0.12, dim, dim)
  thorn([-0.12, 0.1], [-0.32, 0.12], [-0.52, 0.22], 0.13, dim, dim)
  thorn([-0.12, 0], [-0.34, -0.02], [-0.56, 0.02], 0.13, red, dim) // mane
  thorn([-0.04, -0.14], [-0.36, -0.16], [-0.62, -0.46], 0.13, horn, horn)
  part(
    [
      [-0.02, 0.06],
      [0.5, 0.04],
      [0.46, 0.3],
      [0.1, 0.24],
    ],
    15,
  ) // the dark of the mouth
  part(
    [
      [-0.14, 0.06],
      [0.06, 0.12],
      [0.22, 0.24],
      [0.6, 0.33],
      [0.66, 0.27],
      [0.64, 0.4],
      [0.5, 0.46],
      [0.16, 0.4],
      [-0.12, 0.28],
    ],
    (a, b) => (b > 0.34 + a * 0.1 ? dim : red),
  )
  for (let a = 0.2; a < 0.84; a += 0.5 / head) dot(hx + a * head, hy + (0.2 + Math.sin(a * 7) * 0.03) * head, lit)
  part(
    [
      [0.78, 0.1],
      [0.98, 0.2],
      [0.78, 0.3],
    ],
    lit,
  ) // barbed tongue
  part(
    [
      [-0.2, 0.16],
      [-0.22, -0.04],
      [-0.08, -0.2],
      [0.1, -0.22],
      [0.24, -0.12],
      [0.5, -0.1],
      [0.6, -0.2],
      [0.72, -0.16],
      [0.8, -0.02],
      [0.8, 0.12],
      [0.7, 0.09],
      [0.36, 0.07],
      [0.2, 0.12],
      [0.06, 0.2],
    ],
    (a, b) => (b < -0.1 + a * 0.05 ? lit : a < -0.06 || b > 0.06 ? dim : red),
  )
  thorn([0.04, -0.17], [-0.26, -0.34], [-0.5, -0.78], 0.16, bone, horn) // the great horn sweeps back
  for (const [a, b, v] of [
    [0.62, 0.12, white],
    [0.62, 0.16, white],
    [0.74, 0.14, white],
    [0.74, 0.18, white],
    [0.46, 0.11, white],
    [0.56, 0.28, white],
    [0.56, 0.24, white],
    [0.4, 0.24, white],
    [0.1, -0.1, 15],
    [0.14, -0.07, 15],
    [0.18, -0.05, 15],
    [0.22, -0.03, 15],
    [0.14, -0.03, gold],
    [0.18, -0.01, gold],
    [0.1, -0.05, gold],
    [0.72, -0.06, 15],
  ])
    dot(hx + a * head, hy + b * head, v) // fangs, a heavy brow, a narrow eye, a nostril
}

/* A mast at x with its sail set behind it. The sail is a fan: ribs leave the mast close together and spread toward the back
   edge, which dips between them. The sail is strips of cloth sewn together, some of them patched. It swells between the ribs, is
   in shade by the mast, and is paler toward the back. */
function rig(t, W, H, n, x, foot, tall, wide, ribs, spar) {
  const back = (f) => wide * (0.86 + 0.2 * Math.sin(f * Math.PI * 0.8) - 0.7 * f ** 2.6),
    rise = (f, q) => tall * (f ** (1.25 - 0.25 * q) * (1 - 0.03 * q) + 0.09 * q * Math.sin(f * Math.PI))
  for (let f = 0; f <= 1; f += 0.3 / tall)
    for (let q = 0; q <= 1; q += 0.4 / wide) {
      const p = (f * ribs) % 1,
        reach = back(f) - Math.sin(p * Math.PI) * wide * 0.05,
        X = Math.round(x - reach * q),
        Y = Math.round(foot - rise(f, q))
      if (X < 0 || X >= W || Y < 0 || Y >= H) continue
      const rib = (p * tall) / ribs < 1,
        edge = (p * tall) / ribs < 2, // the top of each rib catches the light
        worn = (n(X * 0.14, Y * 0.2, 51) - 0.5) * 3.4 + (n(X * 0.6, Y * 0.12, 52) - 0.5) * 2.2,
        strip = q * 4.2 + f * 0.25,
        seam = tall > 40 && Math.abs((strip % 1) - 0.5) * wide < 2.1 ? -1.6 : 0,
        piece = Math.floor(f * ribs) * 5 + Math.floor(strip),
        patch = n(piece * 3.7, 9, 53) > 0.74 ? -1.8 : n(piece * 2.3, 4, 54) > 0.8 ? 1.6 : 0,
        swell = Math.sin(p * Math.PI) * 2.4 - (1 - p) ** 3 * 3.4,
        shade = -3.2 * Math.max(0, 1 - q * 9)
      t[Y * W + X] =
        SAIL + (rib ? 1 : edge ? 12 : clamp(Math.round(6.6 + swell + q * 3 + seam + patch + shade + worn), 1, 15))
    }
  const thick = tall > 50 ? 3 : tall > H * 0.1 ? 2 : 1
  for (let y = foot - tall * spar; y < foot + tall * 0.3; y++) {
    const lashed = Math.round(foot - y) % Math.round(tall * 0.17) < 2 // with rope, where the ribs meet it
    for (let i = 0; i < thick; i++) {
      const o = Math.round(y) * W + Math.round(x) + i
      if (o >= 0 && o < t.length) t[o] = BARK + (lashed ? 1 + i : [2, thick > 2 ? 6 : 10, 10][i])
    }
  }
}

const SHADED = { [HUES.r]: HUES.f, [HUES.w]: HUES.o }

/* Fly a flag aft from the masthead at (x, y). `phase` moves its ripple, which grows toward the loose end. The
   far side of each ripple is in shade. */
function flag(t, W, H, x, y, wide, tall, look, phase) {
  for (let a = 0; a < wide; a++) {
    const lift = Math.round(Math.sin(a * 0.5 - phase) * 1.5 * Math.min(1, a / 9))
    for (let b = 0; b < tall; b++) {
      const px = x - 1 - a,
        py = y + b + lift
      if (px < 0 || py < 0 || py >= H) continue
      const c = look(a, b),
        folded = Math.cos(a * 0.5 - phase) * Math.min(1, a / 5) > 0.6
      t[py * W + px] = (folded && SHADED[c]) || c
    }
  }
}
