/* The robot's rod, line and float, drawn live over the boat so they can move when a visitor takes the rod. */

import { HUES } from './boat.js'
import { css } from './colour.js'
import { CLEAR } from './materials.js'
import { page } from './page.js'
import { boatNow, bob } from './water.js'

/* What the game asks for, 0 to 1: how far the float is under, how hard the line is pulled, how close the fish has been
   brought in, and how near the surface it is. `now` follows `want` smoothly. `strain` colours
   the line. `ring` is the timing ring, if it's out,
   `fish` a picture of the one hanging from the rod, `bite` is whether one has just taken the float, `fraying` whether
   the line is about to break, and `snapped` whether it just did. */
const want = { dip: 0, pull: 0, strain: 0, near: 0, shade: 0, ring: null, fish: null, bite: false, fraying: false, snapped: false },
  now = { dip: 0, pull: 0, near: 0, shade: 0 }
let hung = null, // the caught fish, at the size it hangs
  tossed = null, // the one just let go: its picture, where it was let go from and how long ago
  recast = null, // the line out of the water: how long for, and where it broke if it did
  alarm = 0, // seconds the robot has been startled
  splash = 9 // seconds since the water was last broken

/* Take a message from the game. */
export function play(part) {
  if ((part.dip && !want.dip) || (part.fish && !want.fish)) splash = 0
  if (want.fish && !part.fish && hung) {
    tossed = { art: hung, age: 0 }
    recast = { age: 0 }
  }
  if (part.snapped && !want.snapped) recast = { age: 0, broke: true }
  if (part.fish !== want.fish) hung = null
  Object.assign(want, part)
}

/* Take the rod that came with the boat out of its picture, before that is coloured. */
export function unrig(boat) {
  for (const [x, y] of boat.tackle.pixels) boat.t[(y - boat.y) * boat.w + x - boat.x] = CLEAR
}

/* Where the line meets the water. A hooked fish darts about, and comes in toward the boat. */
export function floatAt(s) {
  const { float, tackle } = boatNow(s),
    dart = (Math.sin(s.t * 2.3) * 0.6 + Math.sin(s.t * 5.1) * 0.4) * 5 * now.pull * (want.ring ? 0.2 : 1)
  return float + (tackle.hand[0] - 3 - float) * now.near * 0.8 + dart * (1 - now.near * 0.6)
}

/* Draw the fish's shadow, the timing ring, the rod, the line, and the float or the fish on the end of it. */
export function tackle(s) {
  const dt = s.dt || 1 // with no clock running, everything goes straight to its place
  splash += dt
  if (recast && (!s.dt || (recast.age += dt) > IDLE + CAST)) {
    recast = null
    splash = 0
  }
  for (const k in now) now[k] += (want[k] - now[k]) * Math.min(1, dt * (k === 'dip' ? 14 : 6))
  const { big, t, look, scale } = s,
    boat = boatNow(s),
    { hand, reach, lift } = boat.tackle,
    inks = look.ramps[5],
    water = s.bases[5],
    rise = bob(s),
    float = floatAt(s),
    dot = (x, y, ink) => {
      page.g.fillStyle = ink
      page.g.fillRect(Math.round(x * big * scale) / scale, Math.round(y * big * scale) / scale, big, big)
    },
    aboard = (x, y, ink) => {
      page.g.fillStyle = ink
      page.g.fillRect(Math.round(x * big), Math.round((y - rise) * big) + rise * big, big, big)
    }, // moves exactly as the boat does
    twice = (x, y, ink, draw = dot) => {
      draw(x, y, ink)
      const deep = (water - y) / 1.12
      page.g.globalAlpha = 0.45
      dot(Math.round(x + Math.sin(deep * 0.5 - t * 1.1) * (0.4 + deep * 0.05)), Math.round(water + deep), ink)
      page.g.globalAlpha = 1
    }, // with its reflection
    thrown = recast ? Math.floor((recast.age - IDLE) * FRAMES) : -1, // the drawing of the throw that's up
    throwing = thrown >= 0 ? THROW[Math.min(thrown, THROW.length - 1)] : null,
    broke = recast?.broke && !throwing
  if (now.shade > 0.02 && !want.fish && !recast) {
    const long = reach * 0.42,
      x = float - Math.cos(t * 1.3) * (1 - now.dip) * long * (1.6 - now.shade)
    page.g.globalAlpha = now.shade * 0.42
    page.g.fillStyle = css(look.ramps[5][15])
    for (let row = -2; row <= 2; row++) {
      const half = long * Math.sqrt(1 - (row / 2.6) ** 2)
      page.g.fillRect(Math.round((x - half) * big), Math.round((water + 4 + row) * big), Math.round(half * 2) * big, big)
    }
    page.g.globalAlpha = 1
  }
  if (want.ring) ring(s, float, water + 2, reach * 0.75, dot)
  // pulled, the rod's tip comes down and in
  const spring = broke ? Math.exp(-5 * recast.age) * Math.sin(recast.age * 26) * 0.4 : 0, // let off, it shakes
    bend = (want.fish ? 0.3 : now.pull * (0.42 + 0.08 * Math.sin(t * 9))) - spring,
    lean = want.fish ? [0.1, 0.5, 0.5, 0.3, 0.3, 0.5, 0.5][Math.floor(splash * FRAMES)] ?? 0.4 : (throwing?.lean ?? 0), // a catch is held up high
    rod = (u) => {
      const x = -reach * u * (1 - bend * 0.15),
        y = -lift * (Math.sin((u * Math.PI) / 2) - bend * u ** 3)
      return [hand[0] + x * Math.cos(lean) - y * Math.sin(lean), hand[1] + rise + x * Math.sin(lean) + y * Math.cos(lean)]
    },
    [tipX, tipY] = rod(1),
    wood = css(inks[14]),
    flicker = want.fraying && Math.floor(t * 12) % 2,
    thread = want.strain === 1 && !flicker ? RED : css(inks[want.strain > 0.25 ? HUES.g : 12])
  for (let i = 0; i <= reach * 1.5; i++) twice(...rod(i / (reach * 1.5)), wood, aboard)
  const danger = broke || want.strain === 1
  alarm = danger || want.bite ? alarm + dt : 0
  if (alarm)
    for (const aside of want.fraying ? [-3, 3] : [0])
      mark(boat.hat[0] + aside, boat.hat[1] + rise - 2 + Math.round(4 * Math.exp(-14 * alarm)) - (danger && Math.sin(t * 22) > 0 ? 1 : 0), danger ? RED : css(inks[HUES.g]), css(inks[15]), aboard)
  if (tossed) toss(s, tipX, tipY, dt, dot)
  if (want.fish) return hang(s, tipX, tipY, dot, thread)
  if (broke) {
    snap(s, tipX, tipY, float, twice)
    return drops(s, recast.x, recast.age, dot)
  }
  let x = float,
    y = water + now.dip * 5
  if (recast) {
    const f = throwing?.out ?? 0
    x = tipX + (float - tipX) * f
    y = tipY + 7 + (water - tipY - 7) * f * f - 40 * f * (1 - f)
  }
  const end = Math.min(y, water),
    long = Math.max(1, Math.abs(x - tipX), Math.abs(end - tipY)),
    slack = 1.4 - now.pull * 0.4
  for (let b = 1; b <= long; b++) twice(tipX + (x - tipX) * (b / long) ** slack + (want.fraying ? Math.sin(b * 0.9 + t * 40) * 1.2 * Math.sin((b / long) * Math.PI) : 0), tipY + (end - tipY) * (b / long), thread)
  boat.tackle.float.forEach((v, i) => {
    if (y + i - 3 > water + 0.5) return
    dot(x, y + i - 3, css(inks[v]))
    dot(x + 1, y + i - 3, css(inks[v]))
  })
  if (!recast) drops(s, float, splash, dot)
}

const RED = '#e8503f' // brighter than the flags', to show at night

/* A slim exclamation mark standing on (x, y), with a hairline shadow down one side. */
function mark(x, y, ink, shadow, dot) {
  for (const b of [1, 2, 4, 5, 6, 7, 8, 9]) [ink, ink, shadow].forEach((c, a) => dot(x - 1 + a, y - b, c))
}

const FRAMES = 10, // drawings a second: few, and held, like a sprite's
  THROW = [
    { lean: 0.15, out: 0 },
    { lean: 0.8, out: 0 }, // back over the shoulder, and held there
    { lean: 0.95, out: 0 },
    { lean: 0.95, out: 0 },
    { lean: 0.95, out: 0 },
    { lean: -0.3, out: 0.35 }, // forward all at once, and the float's away
    { lean: -0.3, out: 0.7 },
    { lean: -0.15, out: 0.9 },
  ], // the drawings of a throw: how far the rod leans, in radians, and how far out the float is
  IDLE = 0.9, // seconds the line stays out of the water before it's thrown back in
  CAST = THROW.length / FRAMES

/* The line just broken: the top half springs up to the rod, the rest drops in the water and the fish makes off. */
function snap(s, tipX, tipY, float, twice) {
  const age = Math.floor(recast.age * FRAMES * 1.5) / FRAMES / 1.5,
    water = s.bases[5],
    inks = s.look.ramps[5],
    ink = age < 0.2 ? RED : css(inks[12]),
    half = ((water - tipY) * 0.45) | 0
  recast.x ??= float
  const coil = 0.35 + 0.65 * Math.exp(-2.5 * age) * Math.cos(age * 11)
  for (let b = 1; b <= half; b++) twice(tipX + Math.sin(b * 0.6 + age * 16) * 5 * Math.exp(-2 * age) * Math.min(1, age * 8) * (b / half), tipY + b * coil, ink)
  for (let b = half + 2; tipY + b + 170 * age * age < water; b++) {
    const u = b / (water - tipY)
    twice(tipX + (recast.x - tipX) * u - age * 24 * u + Math.sin(b * 0.5 + age * 12) * 4 * age, tipY + b + 170 * age * age, ink)
  }
  swim(s, recast.x, age / IDLE)
}

/* A fish's shadow making off to the left, `f` of the way to out of sight. */
function swim({ big, bases, look }, x, f) {
  const { g } = page
  g.globalAlpha = 0.42 * (1 - f)
  g.fillStyle = css(look.ramps[5][15])
  for (let row = -2; row <= 2; row++) {
    const half = 9 * Math.sqrt(1 - (row / 2.6) ** 2)
    g.fillRect(Math.round(x - f * f * 60 - half) * big, Math.round(bases[5] + 5 + row) * big, Math.round(half * 2) * big, big)
  }
  g.globalAlpha = 1
}

/* Drops thrown up where the water was broken, `age` seconds ago. */
function drops({ look, bases }, x, age, dot) {
  const f = age / 0.8
  if (f < 0 || f > 1) return
  for (let i = 0; i < 22; i++) {
    const high = 5 + ((i * 7) % 5) * 2.4
    dot(x + Math.sin(i * 5.3) * 11 * f, bases[5] - high * 4 * f * (1 - f), css(i % 4 ? look.glint : look.birds[0]))
  }
}

/* The timing ring, lying on the water round the fish: part of it is gold, and a red mark runs round it. Each painted pixel near it gets
   one colour, so its edges climb in steps like the rest of the picture. */
function ring({ look }, x, y, R, dot) {
  const { needle, from, to } = want.ring,
    inks = look.ramps[5],
    flat = 0.42,
    mark = [Math.round(Math.sin(needle * Math.PI * 2) * R), Math.round(-Math.cos(needle * Math.PI * 2) * R * flat)],
    wide = Math.ceil(R + 5),
    tall = Math.ceil(R * flat + 6)
  for (let j = -tall; j <= tall; j++)
    for (let i = -wide; i <= wide; i++) {
      const v = j / flat,
        far = Math.hypot(i, v) || 1,
        off = Math.abs(far - R) / Math.hypot(i / far, v / flat / far), // pixels from the line of the ring
        f = (Math.atan2(i, -v) / (Math.PI * 2) + 1) % 1, // how far round, clockwise from the top
        [a, b] = [Math.abs(i - mark[0]), Math.abs(j - mark[1])]
      if (a < 3 && b < 4) {
        dot(x + i, y + j, RED)
        continue
      }
      const ink =
        a < 4 && b < 5 && a + b < 7 ? 15 // no corners
        : f > from && f < to && off < 2 ? HUES.g
        : f > from - 0.012 && f < to + 0.012 && off < 3 ? 15
        : off < 0.6 ? HUES.w
        : off < 1.6 ? 15
        : null
      if (ink !== null) dot(x + i, y + j, css(inks[ink]))
    }
}

/* The caught fish hanging by its mouth from the tip of the rod, dripping. */
function hang(s, x, y, dot, thread) {
  const { fish } = want,
    { big, t, bases } = s,
    long = 30,
    wide = Math.round((long * fish.height) / fish.width)
  if (!hung) {
    const from = new OffscreenCanvas(fish.width, fish.height)
    from.getContext('2d').putImageData(fish, 0, 0)
    hung = new OffscreenCanvas(wide, long)
    const g = hung.getContext('2d')
    g.imageSmoothingQuality = 'high'
    g.setTransform(0, 1, -1, 0, wide, 0) // head up
    g.drawImage(from, 0, 0, long, wide)
  }
  for (let b = 0; b < 4; b++) dot(x, y + b, thread)
  page.g.imageSmoothingEnabled = false
  for (let b = 0; b < long; b++) {
    const sway = Math.round(Math.sin(t * 4) * b * 0.1) // row by row, so its pixels stay square to the rest
    page.g.drawImage(hung, 0, b, wide, 1, Math.round(x - wide / 2 + sway) * big, Math.round(y + 3 + b) * big, wide * big, big)
  }
  drops(s, x, splash, dot)
  for (let i = 0; i < 6; i++) {
    const shine = Math.sin(t * 5 + i * 2.4), // a ring of sparkles, each coming and going
      a = x + Math.sin(i * 1.05) * (wide * 0.5 + 8),
      b = y + long / 2 - Math.cos(i * 1.05) * 19
    if (shine < 0) continue
    dot(a, b, css(s.look.ramps[5][HUES.g]))
    if (shine > 0.6) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(a + c, b + d, css(s.look.ramps[5][HUES.g]))
  }
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.9 + i / 3) % 1
    dot(x + i * 2 - 2, y + long + (bases[5] - y - long) * f * f, css(s.look.glint))
  }
}

const FLIGHT = 0.85, // seconds a fish spends in the air
  AWAY = 1.4 // and then swimming off

/* The fish let go: it turns over in the air, dives in with a splash, and its shadow swims away. */
function toss(s, tipX, tipY, dt, dot) {
  const { art } = tossed,
    { big, bases } = s,
    { g } = page,
    water = bases[5],
    age = (tossed.age += dt)
  tossed.x ??= tipX
  tossed.y ??= tipY + 3 + art.height / 2
  const end = tossed.x - 30
  if (age > FLIGHT) {
    const f = (age - FLIGHT) / AWAY
    if (f > 1) return (tossed = null)
    swim(s, end - 6, f)
  } else {
    const f = Math.floor(age * FRAMES * 1.2) / FRAMES / 1.2 / FLIGHT,
      side = Math.ceil(Math.hypot(art.width, art.height)),
      turned = new OffscreenCanvas(side, side),
      tg = turned.getContext('2d'),
      deep = water + art.height * 0.6,
      top = Math.round(tossed.y + (deep - tossed.y) * f * f - 62 * f * (1 - f) - side / 2),
      seen = Math.min(side, water - top) // the water hides the rest
    tg.imageSmoothingEnabled = false
    tg.translate(side / 2, side / 2)
    tg.rotate((-Math.round((2.7 * f) / (Math.PI / 8)) * Math.PI) / 8)
    tg.drawImage(art, -art.width / 2, -art.height / 2)
    g.imageSmoothingEnabled = false
    if (seen > 0) g.drawImage(turned, 0, 0, side, seen, Math.round(tossed.x + (end - tossed.x) * f - side / 2) * big, top * big, side * big, seen * big)
  }
  drops(s, end, age - FLIGHT * 0.85, dot)
}
