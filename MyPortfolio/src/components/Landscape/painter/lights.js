/* String lights, laid over any theme, either warm white or in Christmas colours: strings of bulbs swagged in scallops through each pine and bamboo grove on
   the front rocks, and strings dressing the junk along its rigging and its rail. A thin dark wire sags between the bulbs; each
   bulb is a dark cap over glass with a highlight, ringed by a halo in its own hue, and under a dark sky it blooms and casts a
   little coloured light on what is round it. Each light breaks on the water below. Where they go comes from the land and the
   seed, so a still picture always shows them the same. Christmas lights twinkle with a slow fade chasing along each string;
   warm lights only shimmer. With nothing moving (t stays 0) they are all fully lit. */

import { LEAF, SCRUB } from './materials.js'
import { page } from './page.js'
import { rng } from './random.js'

/* The bulbs' colours: red, green, amber, blue, orange, and a warm white. On the boat they come in that order; in the trees
   green would vanish into the leaves, so the warm white takes its place. */
const HUES = ['#f2382f', '#26b84c', '#ffc414', '#2a78f4', '#ff7414', '#fff0c4'],
  ON_BOAT = [0, 1, 2, 3, 4],
  IN_TREES = [0, 2, 3, 5, 4],
  WIRE = '#1b1512',
  /* In the boat's own measure, along its ropes and rail (see `launch` in boat.js): from, to, and how far the string sags.
     `feet` is the spot on the rail just in front of the fisherman, so nothing hangs across him. */
  rigging = (feet) => [
    [[1.5, -1.62], [0.96, -2.75], -0.1], // the dragon's head up to the main masthead
    [[0.92, -2.75], [-0.28, -1.95], 0.3], // across to the mizzen masthead
    [[-0.32, -1.9], feet, 0.1], // down to the rail
    [[-0.1, -1.3], [-0.24, -0.4], 0], // the stay at the foot of the mizzen
    [feet, [-0.6, -0.36], 0.02], // along the rail...
    [[-0.6, -0.36], [0.5, -0.34], 0.02],
    [[0.5, -0.34], [1.18, -0.46], 0.02], // ...to the dragon's neck
  ]

/* Mix two #rrggbb colours, `f` of the way from a to b, as #rrggbb. */
function mix(a, b, f) {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f).toString(16).padStart(2, '0')).join('')}`
}

/* One bulb of glass `w` by `h` painted pixels in `hue`, under a cap: lightened glass with a highlight in its top corner and its
   own hue deepening at the foot, ringed by a halo of that hue, which is stronger by day, when there is less glow to carry it. The glass's top left
   is one pixel in and two down. */
function bulb(hue, big, dark, w, h) {
  const art = new OffscreenCanvas(big * (w + 2), big * (h + 3)),
    g = art.getContext('2d'),
    dot = (x, y, colour, alpha = 1) => {
      g.globalAlpha = alpha
      g.fillStyle = colour
      g.fillRect(x * big, y * big, big, big)
    }
  for (let y = 1; y <= h + 2; y++)
    for (let x = 0; x < w + 2; x++) {
      const edge = x === 0 || x === w + 1 || y === h + 2
      if (edge && !((x === 0 || x === w + 1) && y === h + 2)) dot(x, y, hue, dark ? 0.6 : 0.95) // rounded at the foot
    }
  for (let x = 1; x <= w; x++) {
    dot(x, 0, WIRE) // the cap, where it meets the wire
    for (let y = 1; y <= h; y++) dot(x, y + 1, y === h && h > 1 ? hue : mix(hue, '#ffffff', 0.35))
  }
  dot(1, 2, mix(hue, '#ffffff', 0.8)) // the highlight
  return art
}

/* The soft light round a bulb: a disc `R` painted pixels across its half, fading in a few flat steps, at `peak` of its full
   strength, to be put onto what is there so it lights the needles, leaves and sail round it. */
function bloom(hue, big, R, peak = 1) {
  const art = new OffscreenCanvas((R * 2 + 1) * big, (R * 2 + 1) * big),
    g = art.getContext('2d')
  g.fillStyle = hue
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      g.globalAlpha = Math.round(Math.max(0, 1 - Math.hypot(x, y) / (R + 0.5)) ** 1.6 * 5) * 0.11 * peak
      g.fillRect((x + R) * big, (y + R) * big, big, big)
    }
  return art
}

/* One warm bulb, the same size as `bulb` makes, read as a point of light rather than a lantern: hot, nearly white glass with
   an amber rim, softened at its corners, and by day only a faint cap. */
function point(core, halo, big, dark, w, h) {
  const art = new OffscreenCanvas(big * (w + 2), big * (h + 3)),
    g = art.getContext('2d'),
    dot = (x, y, colour, alpha = 1) => {
      g.globalAlpha = alpha
      g.fillStyle = colour
      g.fillRect(x * big, y * big, big, big)
    }
  for (let y = 1; y <= h + 2; y++)
    for (let x = 0; x < w + 2; x++) {
      const side = x === 0 || x === w + 1,
        foot = y === h + 2
      if (side || foot) dot(x, y, halo, (side && (foot || y === 1) ? 0.3 : 0.8) * (dark ? 0.9 : 1)) // the rim, faint at its corners
    }
  for (let x = 1; x <= w; x++) {
    if (!dark) dot(x, 0, WIRE, 0.3) // a faint cap, so it still sits on the wire in daylight
    for (let y = 1; y <= h; y++) dot(x, y + 1, y === h && h > 1 ? core : mix(core, '#ffffff', 0.55))
  }
  dot(1, 2, '#fffaf0') // the hottest point
  return art
}

/* The warm glow round a warm bulb: a disc `R` painted pixels across its half in four flat steps, the core's colour in the
   middle going amber and then deep orange further out. Strongest under a dark sky, where the outer steps cast a faint warm
   light on the needles. */
function halo(core, amber, big, R, peak) {
  const art = new OffscreenCanvas((R * 2 + 1) * big, (R * 2 + 1) * big),
    g = art.getContext('2d')
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      const f = 1 - Math.hypot(x, y) / (R + 0.5),
        step = f > 0.8 ? 3 : f > 0.6 ? 2 : f > 0.33 ? 1 : f > 0 ? 0 : -1 // a bright, tight glow and a wide, faint cast
      if (step < 0) continue
      g.globalAlpha = peak * [0.07, 0.15, 0.45, 0.9][step]
      g.fillStyle = [mix(amber, '#ff5a00', 0.5), amber, mix(core, amber, 0.5), core][step]
      g.fillRect((x + R) * big, (y + R) * big, big, big)
    }
  return art
}

/* The warm lights' colours in picture `s`: an incandescent gold core and an amber halo, each leaning a little toward the theme's
   own warm light. */
const warmth = ({ look }) => [mix('#ffd27a', hex(look.warm), 0.12), mix('#ff9a2e', hex(look.warm), 0.15)]

/* A packed theme colour (see `css` in colour.js) as #rrggbb. */
const hex = (c) => `#${[c & 255, (c >>> 8) & 255, (c >>> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('')}`

/* The colour of each bulb, by its place in HUES: those colours for Christmas lights; for warm lights, one warm white leaning
   toward the theme's own warm light, in every place, worked out once for each picture. */
const hues = (s) => (s.look.lights.warm ? (s.pads.hues ??= HUES.map(() => warmth(s)[0])) : HUES)

/* The pictures for bulbs with glass `w` by `h` in picture `s`, and their blooms, one for each colour, made once. Warm lights
   are all one colour, so they share one picture, with a wider glow, and some glow by day too. */
function sprites(s, w, h) {
  const { big, look, pads } = s,
    { dark, warm } = look.lights
  if (warm && !pads[`bulbs${w}${h}`]) {
    const [core, amber] = warmth(s),
      one = { bulb: point(core, amber, big, dark, w, h), bloom: halo(core, amber, big, (h > 2 ? 3 : 2) + (dark ? 4 : 1), dark ? 1 : 0.6) }
    pads[`bulbs${w}${h}`] = HUES.map(() => one)
  }
  return (pads[`bulbs${w}${h}`] ??= hues(s).map((hue) => ({ bulb: bulb(hue, big, dark, w, h), bloom: bloom(hue, big, h > 2 ? 5 : 3, dark ? 1 : 1.4) })))
}

/* How bright bulb `b` (the `i`th of its string) is now in picture `s`. Christmas lights have a slow fade chasing along the
   string and each bulb twinkling at its own pace; warm lights only shimmer gently. Both come in over the first seconds, so
   with nothing moving every bulb is fully lit. */
function glow({ t, look }, { i, pace }) {
  const chase = Math.max(0, Math.cos(t * 1.2 - i * 0.45)) ** 4,
    twinkle = (0.5 - 0.5 * Math.cos(t * pace)) ** 2
  return 1 - Math.min(1, t * 0.5) * (look.lights.warm ? 0.22 * twinkle : 0.6 * chase + 0.3 * twinkle)
}

/* How thickly lights are hung in picture `s`: fully on a wide view, thinning to half on a phone's, where the same tree or boat
   fills far more of a picture only a few hundred painted pixels wide. */
const thick = (s) => Math.min(1, Math.max(0.5, s.W / 540))

/* Lights along a set of sagging strings, given as [x0, y0, x1, y1, sag] in picture pixels, with colours in the order `hues`:
   the wire, drawn once onto its own canvas, and bulbs every `gap` pixels or so along each, numbered in order for the chase.
   They are hung by hand: `r` shifts each a little along its string and drops it up to `hang` pixels below the wire on a
   thread of its own, and a bulb that would come within `clear` ([across, down] pixels) of one already hung is left off, so
   no two touch. */
function wire(s, strings, gap, hues, r, clear, hang) {
  const { big } = s,
    pts = [],
    bulbs = []
  for (const [x0, y0, x1, y1, sag] of strings) {
    const long = Math.hypot(x1 - x0, y1 - y0),
      at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)],
      count = Math.max(1, Math.round(long / gap)),
      loose = Math.min(0.6, Math.max(0, 1 - (clear[0] + 1) / (long / count))) // how far a bulb may shift: less where they sit close
    for (let i = 0; i <= long; i++) pts.push(at(i / long).map(Math.round))
    for (let i = 0; i < count; i++) {
      const [x, y] = at((i + 0.5 + (r() - 0.5) * loose) / count).map(Math.round),
        drop = Math.floor(r() * (hang + 1)),
        n = bulbs.length
      if (bulbs.some((b) => Math.abs(b.x - x) < clear[0] && Math.abs(b.y - y - drop) < clear[1])) continue
      for (let d = 1; d <= drop; d++) pts.push([x, y + d]) // the thread it hangs by
      bulbs.push({ x, y: y + drop, i: n, hue: hues[n % hues.length], pace: 1.3 + ((n * 7919) % 13) * 0.12 })
    }
  }
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]),
    left = Math.min(...xs),
    top = Math.min(...ys),
    art = new OffscreenCanvas((Math.max(...xs) - left + 1) * big, (Math.max(...ys) - top + 1) * big),
    g = art.getContext('2d')
  g.fillStyle = WIRE
  g.globalAlpha = 0.85
  for (const [x, y] of pts) g.fillRect((x - left) * big, (y - top) * big, big, big)
  return { art, left, top, bulbs }
}

/* The strings on one piece of the front rocks that grows a pine or bamboo, hung loosely by hand: across each mass of leaves,
   one to three by its size, each wandering up and down through it from one anchor in the leaves to the next, in swags of
   uneven width and depth, and some with an end left drooping off the leaves. A swag that would hang across open sky is
   left out, so they stay among the leaves. A narrow view gets fewer strings with their bulbs further apart (see `thick`), about
   half as many bulbs on a phone. In the piece's
   own pixels, or null where there is nothing to hang them on. `glass` is the size of a bulb's glass. */
function drape(s, p, glass) {
  const { w, h, t } = p,
    U = s.H / 300,
    few = thick(s),
    r = rng(s.seed, `lights${Math.round(p.x)}`),
    leafy = (x, y) => x >= 0 && x < w && y >= 0 && y < h && ((t[y * w + x] >= LEAF && t[y * w + x] < LEAF + 16) || (t[y * w + x] >= SCRUB && t[y * w + x] < SCRUB + 16)),
    among = (x, y) => leafy(x, y) || leafy(x - 3, y) || leafy(x + 3, y) || leafy(x, y - 3) || leafy(x, y + 3),
    seen = new Uint8Array(w * h),
    bamboo = p.grows === 'bamboo',
    parts = [], // the box round each mass of leaves
    strings = []
  for (let o = 0; o < w * h; o++) {
    if (!leafy(o % w, (o / w) | 0) || seen[o]) continue
    const stack = [o],
      part = [w, h, -1, -1]
    let size = 0
    seen[o] = 1
    while (stack.length) {
      const q = stack.pop(),
        x = q % w,
        y = (q / w) | 0
      size++
      part[0] = Math.min(part[0], x)
      part[1] = Math.min(part[1], y)
      part[2] = Math.max(part[2], x)
      part[3] = Math.max(part[3], y)
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]])
        if (leafy(a, b) && !seen[b * w + a]) {
          seen[b * w + a] = 1
          stack.push(b * w + a)
        }
    }
    if (size >= 45 * U * U) parts.push(part) // not moss or tufts
  }
  /* How many of the points along the string from a to b, sagging by `sag`, lie among the leaves, as a share of them all. */
  const held = (a, b, sag) => {
    const steps = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])))
    let count = 0
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      count += among(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u)))
    }
    return count / (steps + 1)
  }
  /* Each mass of leaves gets a string or more by its height, fewer on a narrow view. A string starts at its own height and
     wanders up and down as it crosses; a grove's lower part is grass, so its strings keep to the bamboo above. */
  for (const [x0, y0, x1, y1] of parts) {
    const tall = y1 - y0,
      many = Math.max(1, Math.round(Math.min(3, tall / (16 * U)) * few)),
      span = Math.max((bamboo ? 10 : 12) * U, (x1 - x0) / (bamboo ? 6 : 4)),
      [low, high] = bamboo ? [0.12, 0.5] : [0.15, 0.8] // the share of the mass's height its strings keep to
    /* The leaves nearest row `want` in column x with more below them, or null. */
    const anchor = (x, want) => {
      for (let d = 0; d <= tall * 0.12; d++) for (const y of [want - d, want + d]) if (leafy(x, y) && leafy(x, y + 2)) return [x, y]
      return null
    }
    for (let k = 0; k < many; k++) {
      let last = null,
        level = (k + r()) / many // how far down its share of the mass the string is now
      for (let x = x0 + r() * span * 0.6; x <= x1; x += span * (0.55 + r() * 0.9)) {
        const row = y0 + tall * (low + (high - low) * level),
          rise = last ? (x - last[0]) * 0.6 : tall, // a string climbs or falls no steeper than this
          next = anchor(Math.round(x), Math.round(last ? Math.min(last[1] + rise, Math.max(last[1] - rise, row)) : row))
        if (last && next) {
          const sag = Math.min(14 * U, tall * 0.4, (next[0] - last[0]) * (0.2 + r() * 0.4)),
            fits = [sag, sag * 0.6, sag * 0.3].find((v) => held(last, next, v) >= 0.75) // it hangs among the leaves, not across the sky
          if (fits !== undefined) strings.push([...last, ...next, fits])
        }
        last = next
        level = Math.min(1, Math.max(0, level + (r() - 0.5) * 0.7))
      }
      /* Now and then the end of the string droops off the leaves a little way, down and to one side. */
      const end = last && [last[0] + Math.round((r() - 0.5) * 10 * U), last[1] + Math.round((5 + r() * 5) * U)]
      if (end && r() < 0.6 && held(last, end, 0) >= 0.5) strings.push([...last, ...end, 0])
    }
  }
  if (!strings.length) return null
  const long = strings.reduce((sum, [a, b, c, d]) => sum + Math.hypot(c - a, d - b), 0)
  return wire(s, strings, Math.max((5.5 * U) / Math.sqrt(few), long / 42), IN_TREES, r, [glass[0] + 3, glass[1] + 4], 2) // forty bulbs to a pine at most
}

/* A bulb's light on the water: `count` short dashes in its hue stacked from row `down`, below x, swaying with the ripples and
   breaking up now and then. `shown` is how brightly it is lit. */
function ripple(s, x, down, hue, shown, count, seed) {
  const { big, t, H } = s,
    step = Math.floor(t * 3)
  if (down >= H) return
  page.g.fillStyle = hues(s)[hue]
  for (let j = 0; j < count; j++) {
    const row = down - 2 + j * 2,
      luck = Math.abs(Math.sin(j * 12.9 + step * 78.2 + seed * 3.1) * 437) % 1,
      wide = 1 + Math.round(luck * (2.6 - j * 0.6)),
      sway = Math.round(Math.sin(row * 0.9 + t * 1.7 + seed) * (0.6 + j * 0.4))
    if (luck < 0.2) continue
    page.g.globalAlpha = (s.look.lights.dark ? 0.9 : 0.75) * (1 - j * 0.22) * shown
    page.g.fillRect(Math.round((x + sway - (wide >> 1)) * big), row * big, wide * big, big)
  }
}

const BLINK = 1 / 12 // seconds between redraws of the bulbs and their glow while they move: slow enough changes not to need more

/* How blooms are put onto what is there: added under a dark sky, where they light up what is round them; by day they
   lighten it without washing out to white. */
const blend = ({ look }) => (look.lights.dark ? 'lighter' : 'screen')

/* Draw the blooms of a set of lights onto `g` with offset (x, y) picture pixels, each `art[hue].bloom` centred on its glass. */
function blooms(s, g, lit, art, x, y, h) {
  const { big } = s,
    mid = s.look.lights.warm ? 1 + ((h + 1) >> 1) : h >> 1 // rows down from a bulb's top to the middle of its glass
  for (const b of lit.bulbs) {
    const { bloom } = art[b.hue],
      R = (bloom.width / big - 1) / 2
    g.globalAlpha = glow(s, b)
    g.drawImage(bloom, Math.round((x + b.x - R) * big), (y + b.y + mid - R) * big)
  }
}

/* Draw the wire and the bulbs of a set of lights onto `g` with offset (x, y) picture pixels. */
function bulbs(s, g, lit, art, x, y, w) {
  const { big } = s
  g.globalAlpha = 1
  g.drawImage(lit.art, Math.round((x + lit.left) * big), (y + lit.top) * big)
  for (const b of lit.bulbs) {
    g.globalAlpha = glow(s, b)
    g.drawImage(art[b.hue].bulb, Math.round((x + b.x - 1 - (w >> 1)) * big), (y + b.y) * big)
  }
  g.globalAlpha = 1
}

/* The blooms and the bulbs of a set of lights as they are now, each drawn onto a canvas of its own covering the whole set, so
   a frame puts them on with two pictures rather than two for every bulb. They are redrawn every BLINK seconds, and kept for
   each set of pictures `art`, so the old colours and the new can both be on show while one spreads over the other. */
function layers(s, lit, art, [w, h]) {
  const { big } = s,
    R = (art[0].bloom.width / big - 1) / 2 + 2,
    left = Math.min(lit.left, ...lit.bulbs.map((b) => b.x - R)),
    top = Math.min(lit.top, ...lit.bulbs.map((b) => b.y - R)),
    made = (lit.layers ??= new WeakMap()),
    old = made.get(art)
  if (old && s.t >= old.t && s.t - old.t < BLINK) return old
  const right = Math.max(lit.left + lit.art.width / big, ...lit.bulbs.map((b) => b.x + R)),
    bottom = Math.max(lit.top + lit.art.height / big, ...lit.bulbs.map((b) => b.y + h + 3 + R)),
    sheet = () => new OffscreenCanvas((right - left + 1) * big, (bottom - top + 1) * big).getContext('2d'),
    now = old ?? { left, top, glow: blend(s) && sheet(), bulbs: sheet() }
  now.t = s.t
  if (now.glow) {
    now.glow.clearRect(0, 0, now.glow.canvas.width, now.glow.canvas.height)
    now.glow.globalCompositeOperation = 'lighter'
    blooms(s, now.glow, lit, art, -left, -top, h)
  }
  now.bulbs.clearRect(0, 0, now.bulbs.canvas.width, now.bulbs.canvas.height)
  bulbs(s, now.bulbs, lit, art, -left, -top, w)
  made.set(art, now)
  return now
}

/* Draw lights: their reflections in water whose surface is row `base` (seen `stretch` times as tall), then their blooms put
   onto what is there, then the wire and the bulbs, all moved by (x, y) picture pixels. A still picture has each drawn in
   turn; a moving one, from the layers above. */
function light(s, lit, x, y, base, stretch, size, dashes) {
  const { big } = s,
    art = sprites(s, ...size),
    op = blend(s)
  for (const b of lit.bulbs) ripple(s, x + b.x, Math.round(base + (base - y - b.y) * stretch), b.hue, glow(s, b), dashes, b.i)
  page.g.globalAlpha = 1 // the dashes each had their own strength: left on, the last one's would thin the lights below and the land drawn next
  page.g.imageSmoothingEnabled = false
  if (!s.t) {
    if (op) {
      page.g.globalCompositeOperation = op
      blooms(s, page.g, lit, art, x, y, size[1])
      page.g.globalCompositeOperation = 'source-over'
    }
    page.g.globalAlpha = 1
    return bulbs(s, page.g, lit, art, x, y, size[0])
  }
  const now = layers(s, lit, art, size),
    [X, Y] = [Math.round((x + now.left) * big), (y + now.top) * big]
  if (now.glow) {
    page.g.globalCompositeOperation = op
    page.g.drawImage(now.glow.canvas, X, Y)
    page.g.globalCompositeOperation = 'source-over'
  }
  page.g.drawImage(now.bulbs.canvas, X, Y)
}

/* Draw the lights on a piece of range k, slid `gone` pixels by the sailing, just after the piece itself. */
export function strung(s, p, k, gone) {
  if (!s.look.lights || k !== 4 || !p.grows) return
  const x = p.x - gone
  const day = s.look.lights.warm || s.look.lights.dark ? 0 : 1, // coloured bulbs are a size up by day, with little glow to show them
    glass = s.H > 500 ? [2 + day, 3 + day] : [1 + day, 2 + day] // bigger on a large view, so they read in daylight
  if (p.lit === undefined) p.lit = drape(s, p, glass)
  if (!p.lit || (x + p.w) * s.big < 0 || x * s.big > page.out.width) return
  light(s, p.lit, x, p.y, s.bases[4], 1 / 1.12, glass, 2)
}

/* The strings on the junk, in picture pixels: along each rope from bow to masthead to stern, and along the rail, with fewer
   bulbs on a narrow view (see `thick`). `glass` is the size of a bulb's glass. */
function dress(s, glass) {
  const { mid, size, front } = s.boats[0],
    deck = s.bases[5] - Math.round(size * 0.07),
    X = (a) => mid + a * size,
    Y = (b) => deck + b * size
  return wire(
    s,
    rigging([(front - mid) / size, -0.48]).map(([[a, b], [c, d], sag]) => [X(a), Y(b), X(c), Y(d), sag * size * 0.25]),
    Math.max(4, size * 0.17) / thick(s),
    ON_BOAT,
    rng(s.seed, 'rigging'),
    [glass[0] + 3, glass[1] + 4],
    1,
  )
}

/* Draw the lights on the junk and their light on the water, `lift` pixels up with the boat as it rides the swell. */
export function rigged(s, lift = 0) {
  if (!s.look.lights || !s.boats.length) return
  const day = s.look.lights.warm || s.look.lights.dark ? 0 : 1, // as in the trees
    glass = s.H > 500 ? [1 + day, 2 + day] : [1, 1 + day]
  light(s, (s.pads.rigging ??= dress(s, glass)), 0, lift, s.bases[5], 1.05, glass, 3)
}
