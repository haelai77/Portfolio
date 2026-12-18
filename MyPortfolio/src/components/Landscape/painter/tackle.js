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
  leap = null, // the catch coming out of the water: where from and how long ago
  alarm = 0, // seconds the robot has been startled
  splash = 9, // seconds since the water was last broken
  landed = 9 // seconds since a thrown float came down

/* Take a message from the game. */
export function play(part) {
  if ((part.dip && !want.dip) || (part.fish && !want.fish)) splash = 0
  if (part.fish && !want.fish) leap = { age: 0 }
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
  landed += dt
  if (leap) leap.age += dt
  if (recast && (!s.dt || (recast.age += dt) > IDLE + CAST)) {
    recast = null
    splash = 0
    landed = s.dt ? 0 : 9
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
    thrown = recast ? (recast.age - IDLE) * FRAMES : -1, // how many poses into the throw
    throwing = thrown >= 0 ? { lean: between(THROW.lean, thrown), out: between(THROW.out, thrown) } : null,
    eased = tossed ? Math.exp(-5 * tossed.age) : 0, // the rod comes down gently once the fish is off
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
    bend = (want.fish ? 0.3 : eased * 0.3 + now.pull * (0.42 + 0.08 * Math.sin(t * 9))) - spring,
    lean = want.fish ? between(LIFT, splash * FRAMES) : (throwing?.lean ?? 0) + eased * 0.4, // a catch is held up high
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
  if (want.fish) return hang(s, tipX, tipY, float, dot, thread)
  if (broke) {
    snap(s, tipX, tipY, float, twice)
    return drops(s, recast.x, recast.age, dot)
  }
  let x = float,
    y = water + now.dip * 5 + Math.round(3 * Math.exp(-5 * landed) * Math.sin(landed * 13)) // a thrown float goes under, then bobs up
  if (recast) {
    const f = throwing?.out ?? 0,
      lag = f === 0 && thrown >= 1 ? (between(THROW.lean, thrown) - between(THROW.lean, thrown - 1)) * 12 : 0 // swung, it trails the tip
    if (!f) recast.from = [tipX - lag, tipY + 7] // where the float is let go from
    const [fromX, fromY] = recast.from
    x = fromX + (float - fromX) * f
    y = fromY + (water - fromY) * f * f - 46 * f * (1 - f)
  } else rings(s, float, splash, dot)
  const end = Math.min(y, water),
    long = Math.max(1, Math.abs(x - tipX), Math.abs(end - tipY)),
    slack = 1.4 - now.pull * 0.4
  for (let b = 1; b <= long; b++) twice(tipX + (x - tipX) * (b / long) ** slack + (want.fraying ? Math.sin(b * 0.9 + t * 40) * 1.2 * Math.sin((b / long) * Math.PI) : 0), tipY + (end - tipY) * (b / long), thread)
  boat.tackle.float.forEach((v, i) => {
    if (y + i - 3 > water + 0.5) return
    dot(x, y + i - 3, css(inks[v]))
    dot(x + 1, y + i - 3, css(inks[v]))
  })
  if (!recast) drops(s, float, splash, dot, landed < 1 ? 0.45 : 1)
  if (tossed) toss(s, tipX, tipY, dt, dot)
}

const RED = '#e8503f' // brighter than the flags', to show at night

/* A slim exclamation mark standing on (x, y), with a hairline shadow down one side. */
function mark(x, y, ink, shadow, dot) {
  for (const b of [1, 2, 4, 5, 6, 7, 8, 9]) [ink, ink, shadow].forEach((c, a) => dot(x - 1 + a, y - b, c))
}

const FRAMES = 10, // poses a second, with the rod moving smoothly from each to the next
  THROW = {
    lean: [0, 0.35, 0.8, 1, -0.4, -0.5, -0.25, 0, 0.05, 0], // in radians: back over the shoulder, a moment held, whipped past level, then back
    out: [0, 0, 0, 0, 0, 0.25, 0.5, 0.73, 0.9, 1], // how far out the float is: let go on the whip, slowing as it comes down
  },
  LIFT = [0.1, 0.6, 0.65, 0.6, 0.5, 0.35, 0.45, 0.4], // the rod's lean as a catch is yanked out, dips under its weight as it lands, and recovers
  LEAP = 0.65, // seconds a catch takes from the water to the rod
  IDLE = 0.9, // seconds the line stays out of the water before it's thrown back in
  CAST = (THROW.out.length - 1) / FRAMES

/* The value `at` poses into a list of them, part of the way to the next. It stays at the last. */
function between(poses, at) {
  const n = Math.min(Math.floor(at), poses.length - 1),
    next = poses[Math.min(n + 1, poses.length - 1)]
  return poses[n] + (next - poses[n]) * (at - n) * (n < poses.length - 1)
}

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
  g.globalAlpha = 0.42 * Math.min(1, f * 8) * (1 - f)
  g.fillStyle = css(look.ramps[5][15])
  for (let row = -2; row <= 2; row++) {
    const half = 9 * Math.sqrt(1 - (row / 2.6) ** 2)
    g.fillRect(Math.round((x - f * f * 60 - half) * big), Math.round(bases[5] + 5 + row) * big, Math.round(half * 2) * big, big)
  }
  g.globalAlpha = 1
}

/* Drops thrown up where the water was broken, `age` seconds ago. A bigger `size` throws more of them higher and wider. */
function drops({ look, bases }, x, age, dot, size = 1) {
  const f = age / (0.5 + 0.3 * size)
  if (f < 0 || f > 1) return
  for (let i = 0; i < 22 * size; i++) {
    const high = (5 + ((i * 7) % 5) * 2.4) * size
    dot(x + Math.sin(i * 5.3) * 11 * size * f, bases[5] - high * 4 * f * (1 - f), css(i % 4 ? look.glint : look.birds[0]))
  }
}

/* Two rings spreading over the water from where it was broken, `age` seconds ago, thinning out as they go. */
function rings({ look, bases }, x, age, dot) {
  for (const late of [0, 0.25]) {
    const f = (age - late) / 1.1
    if (f < 0 || f >= 1) continue
    const r = 3 + 13 * f
    for (let a = 0; a < Math.PI * 2; a += (1 + 3 * f) / r) dot(x + Math.cos(a) * r, bases[5] + 1 + Math.sin(a) * r * 0.28, css(look.glint))
  }
}

const GOLD = ['#ffe08a', '#f0be46', '#b97a22'] // lit, plain and in shade

/* The timing ring, lying on the water round the fish: part of it is gold, and a red mark runs round it. It is drawn in steps of half a
   pixel, as whole ones would break up its thin outline. */
function ring({ look }, x, y, R, dot) {
  const { needle, from, to } = want.ring,
    [pale, dark] = [HUES.w, 15].map((hue) => css(look.ramps[5][hue])),
    step = (v) => Math.round(v * 2) / 2,
    /* Part of the ring from `a` to `b` laps, in one ink or in gold, which is lit from above. */
    band = (a, b, wide, ink) => {
      for (let f = a; f < b; f += 0.004) {
        const across = Math.sin(f * Math.PI * 2),
          up = Math.cos(f * Math.PI * 2)
        for (let q = -wide / 2; q <= wide / 2; q += 0.5) {
          const high = (q / wide) * Math.sign(up)
          dot(x + step(across * (R + q)), y - step(up * (R + q) * 0.42), ink === GOLD ? GOLD[high > 0.25 ? 0 : high < -0.2 ? 2 : 1] : ink)
        }
      }
    },
    at = needle % 1
  band(0, 1, 3, dark)
  band(0, 1, 0.5, pale)
  band(from - 0.01, to + 0.01, 6, dark)
  band(from, to, 4, GOLD)
  band(at - 0.03, at + 0.03, 9, dark)
  band(at - 0.016, at + 0.016, 7, RED)
}

/* A picture cut down to `long` pixels from end to end, with hard edges and a dark outline. Each new pixel takes the colour that is
   nearest to the average of those it covers, so markings stay sharp where smoothing would blur them. Returned turned head up. */
function shrunk({ width, height, data }, long) {
  const at = (x, y) => (y * width + x) * 4,
    solid = []
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[at(x, y) + 3] > 127) solid.push([x, y])
  const [left, top] = [0, 1].map((k) => Math.min(...solid.map((p) => p[k]))),
    [right, low] = [0, 1].map((k) => Math.max(...solid.map((p) => p[k]))),
    size = (right - left + 1) / long, // old pixels to a new one
    tall = Math.ceil((low - top + 1) / size),
    cells = new Map()
  for (const [x, y] of solid) {
    const key = [Math.floor((x - left) / size), Math.floor((y - top) / size)].join()
    cells.set(key, [...(cells.get(key) ?? []), data.subarray(at(x, y), at(x, y) + 3)])
  }
  const art = new OffscreenCanvas(tall + 2, long + 2),
    g = art.getContext('2d'),
    kept = [...cells].filter(([, inks]) => inks.length > size * size * 0.4).map(([key, inks]) => [...key.split(',').map(Number), inks])
  g.fillStyle = '#14262c'
  for (const [x, y] of kept) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(tall - y + a, x + 1 + b, 1, 1)
  for (const [x, y, inks] of kept) {
    const mean = [0, 1, 2].map((c) => inks.reduce((sum, ink) => sum + ink[c], 0) / inks.length),
      off = (ink) => mean.reduce((sum, v, c) => sum + (v - ink[c]) ** 2, 0)
    g.fillStyle = `rgb(${inks.reduce((best, ink) => (off(ink) < off(best) ? ink : best)).join(' ')})`
    g.fillRect(tall - y, x + 1, 1, 1)
  }
  return art
}

/* The caught fish: yanked out of the water in a splash, it turns over in the air on its way to the rod, then hangs by its mouth from
   the tip, swinging less and less, and dripping. Its pixels are half the size of the rest, to fit its markings in. */
function hang(s, x, y, float, dot, thread) {
  const { big, t, bases } = s,
    water = bases[5],
    long = 30
  hung ??= shrunk(want.fish, long * 2)
  leap ??= { age: LEAP }
  leap.x ??= float
  const wide = hung.width / 2,
    since = leap.age - LEAP
  drops(s, leap.x, splash, dot, 1.3)
  rings(s, leap.x, splash, dot)
  if (since < 0) {
    const g = 1 - (1 - leap.age / LEAP) ** 2, // quick out of the water, easing in to the rod
      at = (g) => [leap.x + (x - leap.x) * g, water + 4 + (y + 3 + hung.height / 4 - water - 4) * g - 30 * g * (1 - g)],
      [cx, cy] = at(g),
      turn = -(1 - g) * (Math.PI * 2 + 0.5), // a whole turn, coming out head first
      mouth = [cx + (Math.sin(turn) * hung.height) / 4, cy - (Math.cos(turn) * hung.height) / 4],
      reach = Math.max(1, Math.abs(mouth[0] - x), Math.abs(mouth[1] - y))
    for (let b = 0; b <= reach; b++) dot(x + ((mouth[0] - x) * b) / reach, y + ((mouth[1] - y) * b) / reach, thread)
    fling(s, hung, cx, cy, turn, water)
    for (let k = 1; k <= 3; k++) {
      const [a, b] = at(Math.max(0, g - k * 0.08)) // drops shaken off behind it
      dot(a + k, b + 3 + k * k, css(s.look.glint))
    }
    return
  }
  for (let b = 0; b < 4; b++) dot(x, y + b, thread)
  page.g.imageSmoothingEnabled = false
  const swing = 0.08 + 0.3 * Math.exp(-2.5 * since) // it lands swinging, and settles
  for (let b = 0; b < hung.height; b++) {
    const sway = Math.round(Math.sin(since * 6) * b * swing) / 2, // row by row, so its pixels stay square to the rest
      from = Math.round((y + 3 + b / 2) * big),
      to = Math.round((y + 3.5 + b / 2) * big)
    page.g.drawImage(hung, 0, b, hung.width, 1, Math.round((x - wide / 2 + sway) * big), from, wide * big, to - from)
  }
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
    water = s.bases[5],
    age = (tossed.age += dt)
  tossed.x ??= tipX
  tossed.y ??= tipY + 3 + art.height / 4
  const end = tossed.x - 30
  if (age > FLIGHT) {
    const f = (age - FLIGHT) / AWAY
    if (f > 1) return (tossed = null)
    swim(s, end - 6, f)
  } else {
    const f = age / FLIGHT,
      deep = water + art.height * 0.3
    fling(s, art, tossed.x + (end - tossed.x) * f, tossed.y + (deep - tossed.y) * f * f - 62 * f * (1 - f), -Math.PI * f ** 1.3, water) // head first
  }
  rings(s, end, age - FLIGHT * 0.85, dot)
  drops(s, end, age - FLIGHT * 0.85, dot)
}

let spun = null // a canvas a fish is turned on, kept for the next frame

/* A fish picture turned by `turn` about its middle at (x, y), with what is under the water hidden. Its pixels are half the size of the rest. */
function fling({ big }, art, x, y, turn, water) {
  const side = Math.ceil(Math.hypot(art.width, art.height)),
    top = y - side / 4,
    seen = Math.min(side / 2, water - top)
  if (seen <= 0) return
  if (spun?.width !== side) spun = new OffscreenCanvas(side, side)
  const tg = spun.getContext('2d')
  tg.setTransform(1, 0, 0, 1, 0, 0)
  tg.clearRect(0, 0, side, side)
  tg.imageSmoothingEnabled = false
  tg.translate(side / 2, side / 2)
  tg.rotate(turn)
  tg.drawImage(art, -art.width / 2, -art.height / 2)
  page.g.imageSmoothingEnabled = false
  page.g.drawImage(spun, 0, 0, side, seen * 2, Math.round((x - side / 4) * big), Math.round(top * big), (side / 2) * big, Math.round(seen * big))
}
