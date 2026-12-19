/* Two small robots lead climbing the near cliff. One belays from low down. The other climbs, clipping the rope to a bolt every few
   holds, so it always runs down from the leader. Somewhere on the way it falls off and is caught by the last bolt. From the top it is
   lowered, held to the belayer's side of the rope by a sling so that it passes each clip and can take it back. Then it unties, pulls the
   rope down and ties in again. Where they are comes from the time alone, and
   each part ends where the next begins, so it loops without a jump. */

import { open } from './birds.js'
import { HUES, SHELL } from './boat.js'
import { CLEAR, FALL, LEAF, SCRUB, SPEED, TONES, clamp, ease } from './materials.js'
import { rng } from './random.js'
import { hang } from './rope.js'

/* Lengths in parts of 1/300 of the view's height. */
const HOLD = 4, // from one hold to the next
  BOLT = 20, // and from one bolt to the next
  LOWER = 13 // how far it is lowered in a second

/* Lengths in painted pixels, as the robots are always the same size. */
const ARM = 13, // from the feet to a hand held up
  WAIST = 5, // to where the rope is tied
  CHEST = 7, // and to the hands when it sits in the harness
  ASIDE = 3, // from its middle to those hands
  BELAY = [-11, 4], // the belayer's waist, from the foot of the route
  GUIDE = { belay: [2, 7], feed: [1, 3] }, // from there to the hand the rope runs up through
  BRAKE = [-5, 0] // and to the one that holds the spare rope

/* The robots: from behind on the rock, from the side when they sit in the harness. h helmet, H its shade, k visor, e its glow, r jacket,
   d its shade, w chalk bag, o casing. The outline is added by `suit`. Reaching and pulling are mirrored for every other hold. */
const POSES = {
  reach: [
    '.o........',
    '.oo.hh....',
    '..ohhhh...',
    '..ohhhH.o.',
    '..r.oo..o.',
    '..rrrrroo.',
    '...rrrr...',
    '...rrrd...',
    '...dwdooo.',
    '...oo...o.',
    '..oo....oo',
    '..o.......',
    '.oo.......',
  ],
  pull: [
    '..........',
    '....hh....',
    '.o.hhhh...',
    '.o.hhhH...',
    '.oo.oo....',
    '..rrrrrr..',
    '...rrrr.o.',
    '...rrrd.o.',
    '..odwdo...',
    '.oo...oo..',
    '.o.....o..',
    '.oo....o..',
    '.......oo.',
  ],
  grab: [
    '..........',
    '.o..hh....',
    '.o.hhhh...',
    '.oohhhH...',
    '..r.oo....',
    '..rrrrrr..',
    '...rrrr.o.',
    '...rrrdoo.',
    '...dwdo...',
    '..oo.oo...',
    '.oo...oo..',
    '.o.....o..',
    '.oo....oo.',
  ],
  clip: [
    '......o...',
    '......o...',
    '...hh.o...',
    '..hhhho...',
    '..hhhHr...',
    '.o.oo.r...',
    '.oorrrr...',
    '...rrrd...',
    '...dwd....',
    '..oo.oo...',
    '.oo...oo..',
    '.o.....o..',
    '.oo....oo.',
  ],
  hang: [
    '......o...',
    '..hh..o...',
    '.hhhh.o...',
    '.hhhHoo...',
    '..oke.....',
    '.rrrrroo..',
    '.rrrr..o..',
    '.rrrd.oo..',
    '..ddoooo..',
    '...ooo..o.',
    '.....oo.oo',
    '......o...',
    '......oo..',
  ],
  fall: [
    'o.......o.',
    'oo..hh..o.',
    '.oohhhhoo.',
    '..rhhhHr..',
    '..r.oo.r..',
    '...rrrr...',
    '...rrrr...',
    '...rrrd...',
    '..odwdoo..',
    '.oo....oo.',
    '.o......o.',
    'oo......oo',
    '..........',
  ],
  belay: [
    '..........',
    '..hh....o.',
    '.hhhh..oo.',
    '.hhhH..o..',
    '..oke.rr..',
    '.rrrrrr...',
    'orrrr.....',
    'orrrd.....',
    'ooddoooo..',
    '...ooo..o.',
    '.....oo.oo',
    '......o...',
    '......oo..',
  ],
  feed: [
    '..........',
    '..hh......',
    '.hhhh.....',
    '.hhhH.....',
    '..oke.....',
    '.rrrrr.o..',
    'orrrrroo..',
    'orrrd.....',
    'ooddoooo..',
    '...ooo..o.',
    '.....oo.oo',
    '......o...',
    '......oo..',
  ],
  wave: [
    '........o.',
    '....hh..o.',
    '...hhhh.o.',
    '.o.hhhHoo.',
    '.oo.oo.r..',
    '..rrrrrr..',
    '...rrrr...',
    '...rrrd...',
    '...dwd....',
    '..oo.oo...',
    '.oo...oo..',
    '.o.....o..',
    '.oo....oo.',
  ],
  waved: [
    '..........',
    '....hh...o',
    '...hhhh.oo',
    '.o.hhhHoo.',
    '.oo.oo.r..',
    '..rrrrrr..',
    '...rrrr...',
    '...rrrd...',
    '...dwd....',
    '..oo.oo...',
    '.oo...oo..',
    '.o.....o..',
    '.oo....oo.',
  ],
}

/* Everything the leader does on a pitch `tall` painted pixels high, in order: how long each part takes, from which height to which, and
   how many bolts the rope is in, not counting the anchor on the way down. The last bolt is that anchor, at the top. */
function plan(tall, U, r) {
  const bolts = [],
    acts = []
  for (let y = BOLT * U; y < tall - (BOLT * U) / 2; y += BOLT * U) bolts.push(y)
  bolts.push(tall)
  const slip = 1 + Math.floor(r() * Math.max(1, bolts.length - 3)) // the bolt that will catch it
  let high = 0,
    clipped = 0,
    hand = 0
  const act = (kind, long, to = high) => {
    acts.push({ kind, long, from: high, to, clipped, flip: hand % 2 === 1 })
    high = to
  }
  const climb = (to, pace = 1) => {
    while (high < to - 0.5) {
      act('reach', (1 + r() * 0.5) * pace, Math.min(to, high + HOLD * U))
      hand++
    }
  }
  bolts.forEach((bolt, i) => {
    const below = bolt - ARM
    if (i === slip + 1) {
      climb(below - HOLD * U)
      act('fall', 0.6, 2 * (bolts[slip] - WAIST) - high - 3 * U) // as far below the bolt as it was above, and some stretch
      act('hang', 5)
      climb(below, 0.75)
    } else climb(below)
    if (i % 3 === 2) act('rest', 2.2)
    act('clip', 2)
    clipped++
  })
  act('wave', 5)
  const lower = (to) => act('lower', (high - to) / (LOWER * U) + 1, to)
  for (clipped = bolts.length - 1; clipped > 0; clipped--) {
    lower(bolts[clipped - 1] - CHEST)
    act('strip', 1.8)
  }
  lower(0)
  act('pull', 6)
  act('tie', 3)
  return { bolts, acts, whole: acts.reduce((sum, a) => sum + a.long, 0) }
}

/* The rope not yet in use, as two loops hanging from the belayer, one inside the other, that shorten as it is paid out. */
function spare([x, y], used, tall, U) {
  const long = (2 + 4 * clamp(1 - used / (tall * 2.2), 0, 1)) * U
  return [2, 1].map((half) =>
    Array.from({ length: 9 }, (_, i) => {
      const turn = (i / 8) * Math.PI
      return [x - Math.cos(turn) * half, y - 1 - Math.sin(turn) * long * (half === 2 ? 1 : 0.7)]
    }),
  )
}

/* The whole pixels a line of points runs through, one wide. */
function pixels(points) {
  const found = []
  points.slice(1).forEach(([x, y], i) => {
    const [from, at] = points[i],
      n = Math.ceil(Math.max(Math.abs(x - from), Math.abs(y - at))) || 1
    for (let k = 0; k <= n; k++) {
      const next = [Math.round(from + ((x - from) * k) / n), Math.round(at + ((y - at) * k) / n)],
        [last, before] = [found.at(-1), found.at(-2)]
      if (last && last[0] === next[0] && last[1] === next[1]) continue
      if (before && Math.abs(before[0] - next[0]) === 1 && Math.abs(before[1] - next[1]) === 1) found.pop() // cut the corner of a step
      found.push(next)
    }
  })
  return found
}

/* How far across the line of the climb is at a height: it never goes straight up. */
const weave = (high, U) => (Math.sin(high / (17 * U)) * 4 + Math.sin(high / (6 * U) + 1) * 1.2) * U

const between = ([x, y], [u, v], k) => [x + (u - x) * k, y + (v - y) * k]

/* Where everything is `now` seconds into act `n`, as steps across from and up from the foot of the route: the leader's feet, the
   lengths of rope and what holds them, the bolts to show, how far the belayer is pulled up and their pose, and the ends of the `sling` if it is on. Each length is named after the bolt at
   its upper end, or the next one to be clipped. `t` is for the belayer, who lets out slack and takes it in all the time. */
function moment({ bolts, acts }, n, now, U, t) {
  const { kind, long, from, to, clipped } = acts[n],
    u = now / long,
    pins = bolts.map((b) => [weave(b - ARM, U) + 1, b]), // within reach of the hand that clips them
    anchor = pins.at(-1),
    last = pins[clipped - 1],
    top = pins.length - 1
  let high = from + (to - from) * ({ reach: ease(0.35, 0.95, u), fall: u * u, lower: ease(0, 1, u) }[kind] ?? 0),
    x = weave(high, U),
    lift = 0,
    free = 1 // how slack the rest of the rope is
  const down = kind === 'lower' || kind === 'strip',
    off = kind === 'strip' ? ease(0.6, 1, u) : 0, // how far the rope has come from the clip being taken back
    /* How far across the belayer's side of the rope is at height `y`, above the highest of `some` clips left. With none left the sling is
       taken off, and the leader hangs straight down. */
    beside = (y, some) => {
      const clip = pins[some - 1]
      return clip ? between(clip, anchor, clamp((y - clip[1]) / (anchor[1] - clip[1]), 0, 1))[0] : anchor[0] + ASIDE
    },
    strand = (y) => beside(y, clipped) + (off && (beside(y, clipped - 1) - beside(y, clipped)) * off)
  if (kind === 'fall') {
    x = weave(from, U) + (last[0] - weave(from, U)) * u
    free = 1 - u
  } else if (kind === 'hang') {
    free = ease(long - 1.4, long, now)
    high -= Math.sin(now * 5) * 5 * U * Math.exp(-now * 2.2) // the rope stretches and springs back
    x = last[0] + Math.sin(now * 3) * 4 * U * Math.exp(-now * 0.9)
    x += (weave(from, U) - x) * free
    lift = 4 * U * ease(0, 0.2, now) * (1 - ease(0.25, 0.8, now)) // a hop, then back down onto their own bolt
  } else if (down) {
    free = acts[n - 1].kind === 'wave' ? 1 - ease(0, 1.2, now) : 0
    x = strand(high + WAIST) - ASIDE
    x += (weave(from, U) - x) * free
  } else if (kind === 'pull') x = anchor[0] + (weave(0, U) - anchor[0]) * ease(0.5, 1, u)

  const hands = !['hang', 'fall', 'strip'].includes(kind) && Math.cos(t * 1.9) > 0 ? 'feed' : 'belay', // in time with the slack going out
    belay = [BELAY[0] + GUIDE[hands][0], BELAY[1] + lift + GUIDE[hands][1]],
    waist = [x, high + WAIST],
    slack = (5 + 2.5 * Math.sin(t * 1.9)) * U,
    lengths = [],
    apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  let held = pins.slice(0, clipped)
  /* Run the rope on to `to`, with some `extra` beyond a straight line. */
  const run = (name, to, extra = 0) => {
    const from = lengths.at(-1)?.to ?? belay
    lengths.push({ name, from, to, long: apart(from, to) + extra })
  }
  const through = (some) => some.forEach((p) => run(pins.indexOf(p), p, (lengths.length ? 0.4 * U : slack) * free))

  if (kind === 'pull' && u < 0.4) {
    held = []
    run(top, anchor)
    run(top + 1, between(waist, anchor, ease(0.05, 0.4, u))) // the loose end goes up and through
  } else if (kind === 'pull') {
    held = []
    lengths.push({ name: top, from: belay, to: anchor, loose: true, long: apart(belay, anchor) * (1 - ease(0.55, 1, u)) }) // it drops, and is drawn in
  } else if (kind === 'tie') {
    held = []
    const k = ease(0.1, 0.7, u)
    run(0, between(belay, waist, k), slack * k)
  } else if (down) {
    held = [...pins.slice(0, off ? clipped - 1 : clipped), anchor]
    through(held)
    if (off) {
      const l = lengths.at(-1),
        clip = pins[clipped - 1]
      l.long += (apart(l.from, clip) + apart(clip, l.to) - apart(l.from, l.to)) * (1 - off) // the rope it took to go round by the clip is drawn in
    }
    run(top + 1, waist, 2 * U * free)
  } else if (kind === 'clip') {
    const k = ease(0.3, 0.6, u) // a loop is drawn up from the waist to the bolt
    through(held)
    run(clipped, between(waist, pins[clipped], k), clipped ? (2 - 1.6 * k) * U : slack)
    run(clipped + 1, waist, 2 * U * k)
    if (u > 0.6) held = pins.slice(0, clipped + 1)
  } else {
    through(held)
    if (kind === 'fall') lengths.push({ name: clipped, from: last, to: waist, long: from + WAIST - last[1] + 3 * U }) // slack, until it runs out
    else run(clipped, waist, last ? 2 * U * free : slack)
  }
  if (!held.includes(anchor)) held = [...held, anchor] // it is fixed to the rock
  const grip = Math.max(waist[1], (pins[clipped - 1]?.[1] ?? 0) + 1), // the sling stays above the clip
    sling = down && free < 0.5 && held.length > 1 && [waist, [strand(grip), grip]]
  return { x, high, lengths, held, lift, hands, sling }
}

/* Whether there is rock behind the climbers all the way up a line: a body's width either side of column `i` from row `top` down
   to `foot`, and out to the left at the foot, where the belayer hangs with the spare rope. `at(i, j)` is the piece's material
   there. Without this a line near the side of a cliff, or up a thin spire, leaves them hanging in the air. */
function backed(at, wide, i, top, foot) {
  const air = (x, y) => x < 0 || x >= wide || (at(x, y) ?? CLEAR) === CLEAR
  for (let y = top; y <= foot; y += 3) for (let x = i - 8; x <= i + 8; x += 4) if (air(x, y)) return false
  for (let y = foot - 22; y <= foot + 2; y += 3) for (let x = i + BELAY[0] + BRAKE[0] - 4; x < i - 8; x += 4) if (air(x, y)) return false
  return true
}

/* The best line up a near cliff: tall, mostly bare, with rock behind the whole of it, and clear of any waterfall. In the `opening` view it is one as
   little hidden by what is in front as can be. After that it is one still to come, so the climbers arrive with their cliff. Returns the piece it is on, its column, the row of the ledge it starts from, and the plan for it; or nothing. */
export function route(s, opening) {
  const U = s.H / 300,
    gone = s.sail * SPEED[3],
    [from, to] = opening ? [0.45, 0.92] : [1.05, 9] // across the view
  let best = null
  for (const p of s.layers[3]) {
    const foot = Math.round(Math.min(p.h - 1, s.bases[3] - p.y) - 26 * U), // clear of the mist
      at = (i, j) => p.t[j * p.w + i],
      edge = Math.round(6 * U)
    for (let i = edge; i < p.w - edge; i += 2) {
      const x = p.x + i - gone
      if (x < s.W * from || x > s.W * to) continue
      let j = foot,
        bare = 0,
        bush = 0 // rows since the last bare rock
      for (; j > 0; j--) {
        const v = at(i, j)
        if (v === CLEAR || v === FALL || (v >= LEAF && v < SCRUB) || v >= SHELL) break
        bush = v < TONES ? 0 : bush + 1
        if (!bush) bare++
        else if (bush > 16 * U) break
      }
      const top = j + Math.round(6 * U),
        tall = foot - top
      if (tall < 42 * U || !backed(at, p.w, i, top, foot)) continue
      let wet = false,
        hidden = 0 // how much of it is behind something
      for (let y = top - 10; y < foot && !wet; y += 5) {
        for (let near = -edge; near <= edge && !wet; near += 3) wet = at(i + near, y) === FALL
        if (opening && !open(s, x, p.y + y, 4)) hidden += 5 / (tall + 10)
      }
      const worth = tall * (bare / tall) ** 2 * Math.max(0.01, 1 - hidden) ** 3
      if (!wet && worth > (best?.worth ?? 0)) best = { p, i, foot, tall, worth }
    }
  }
  return best && { ...best, ...plan(best.tall, U, rng(`${s.seed}/climb`, best.i)), rope: {}, surface: best.foot - (s.bases[3] - best.p.y) } // the water, as a height up from the foot
}

/* A packed colour `share` of the way to another. */
const toward = (from, to, share) =>
  [0, 8, 16].reduce((sum, by) => sum + (Math.round(((from >> by) & 255) * (1 - share) + ((to >> by) & 255) * share) << by), 0xff000000) >>> 0

/* The poses in this scene's colours, taken part of the way to those of the cliff, with a line of its dark rock round them, for the leader and the belayer in turn, drawn by
   `pad(wide, tall, paint)`. */
export const suit = (ramp, pad) =>
  [
    { h: 'yellow', H: 'yellowShade', r: 'charcoal', d: 'charcoal' },
    { h: 'pink', H: 'pinkShade', r: 'charcoal', d: 'charcoal' },
  ].map((kit) =>
    Object.fromEntries(
      Object.entries(POSES).map(([name, rows]) => [
        name,
        [false, true].map((flip) => {
          const w = rows[0].length + 2,
            part = (x, y) => rows[y - 1]?.[(flip ? w - 1 - x : x) - 1] ?? '.',
            filled = (x, y) => part(x, y) !== '.'
          return pad(w, rows.length + 2, (px) => {
            for (let o = 0; o < px.length; o++) {
              const x = o % w,
                y = (o / w) | 0,
                c = part(x, y)
              if (c !== '.') px[o] = toward(ramp[HUES[kit[c] ?? c]], ramp[6], 0.34)
              else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) px[o] = ramp[13]
            }
          })
        }),
      ]),
    ),
  )

/* The pose of the leader, `now` seconds into an act that lasts `long`. */
function posed(kind, now, long) {
  const u = now / long
  if (kind === 'reach') return u < 0.6 ? 'reach' : 'pull'
  if (kind === 'clip') return u < 0.4 ? 'grab' : 'clip'
  if (kind === 'wave') return now % 0.7 < 0.35 ? 'wave' : 'waved'
  if (kind === 'fall') return 'fall'
  if (kind === 'rest' || kind === 'tie' || kind === 'pull') return 'pull' // holding on, as it has untied
  return 'hang'
}

/* The middle of the head lamp, on the top edge of the helmet, for a figure in a pose with its feet at `x`, `y`. */
function lamp(pose, turned, [x, y]) {
  const top = POSES[pose].findIndex((row) => row.includes('hh')),
    left = POSES[pose][top].indexOf('hh')
  return [x + (turned ? 4 - left : left - 4), y - 13 + top]
}

const nothing = () => {}

/* How far across a line of points is where it first goes down through the water at height `surface`, or nothing if it stays above. */
function dip(points, surface) {
  for (let i = 1; i < points.length; i++) {
    const [[x, y], [u, v]] = [points[i - 1], points[i]]
    if (y >= surface && v < surface) return x + ((u - x) * (y - surface)) / (y - v)
  }
}

/* Drops thrown up where the rope went into the water at `x`, `y` `age` seconds ago, then a faint ring spreading from it now and then
   while it trails in. `fleck` draws one glinting pixel. */
function splash(x, y, age, U, fleck) {
  const f = age / 0.6
  if (f < 1)
    for (let i = 0; i < 10; i++) fleck(x + Math.sin(i * 5.3) * 4 * U * f, y - (1 + ((i * 7) % 5) * 0.6) * U * 4 * f * (1 - f), 1)
  const ring = (age % 1.4) / 1.4,
    wide = (1 + ring * 3) * U
  for (const side of [-1, 1]) fleck(x + side * wide, y + 1, 0.6 * (1 - ring))
}

/* Draw the climbers at `t` seconds, with the land `gone` this far to the left. All of these are placed in painted pixels: `slide` draws
   a picture, `block` a column of pixels in one hue, `glow` the light of a head lamp on the rock, `bulb` the lamp itself and `fleck` a glint
   on the water. */
export function climb({ p, i, foot, surface, ...pitch }, [leader, belayer], t, gone, U, { slide, block, glow = nothing, bulb = nothing, fleck = nothing }) {
  const rope = (points, hue) => {
    for (const dot of pixels(points)) if (dot[1] >= surface) block(...at(dot), 1, hue) // the water hides what is under it
  }
  const { acts, whole } = pitch
  let now = (t + whole * 0.2) % whole, // part of the way up when the page opens
    n = 0
  while (now > acts[n].long) now -= acts[n++].long
  const { kind, long, flip } = acts[n],
    { x, high, lengths, held, lift, hands, sling } = moment(pitch, n, now, U, t),
    used = lengths.reduce((sum, l) => sum + l.long, 0),
    at = ([across, up]) => [p.x + i - gone + across, p.y + foot - up],
    feet = at([x, high]),
    seat = at([BELAY[0] - 1, BELAY[1] - 5 + lift]),
    pose = posed(kind, now, long),
    turned = {
      reach: flip,
      rest: !flip, // as the last pull left it
      pull: now > long / 2 && now < long * 0.9 && now % 1 < 0.5, // it shuffles back to the start
    }[kind],
    lamps = [lamp(pose, turned, feet), lamp(hands, false, seat)]
  for (const l of lamps) glow(...l)
  const device = [BELAY[0], BELAY[1] + lift],
    brake = [device[0] + BRAKE[0], device[1] + BRAKE[1]],
    [outer, inner] = spare(brake, used, pitch.tall, U)
  rope(inner, 'H')
  rope(outer, 'g')
  const line = [brake, device, ...hang(pitch.rope, lengths, t, 130 * U)],
    wet = dip(line, surface)
  rope(line, 'g')
  if (wet === undefined) pitch.rope.wet = undefined // when it last went into the water
  else splash(...at([wet, surface]), t - (pitch.rope.wet ??= t), U, fleck)
  const tether = [BELAY[0], BELAY[1] + 18] // the belayer hangs from a bolt of their own
  rope([tether, device], 'w')
  for (const [across, up] of [...held, tether]) {
    const [x, y] = at([Math.round(across), Math.round(up)]) // a bolt and its sling, in line with the rope
    block(x, y - 4, 1, 'w')
    block(x, y - 3, 3, 'r')
    block(x, y, 1, 'w')
  }
  slide(belayer[hands][0], seat[0] - 6, seat[1] - 14)
  slide(leader[pose][turned ? 1 : 0], feet[0] - 6, feet[1] - 14)
  if (sling) rope(sling, 'r')
  for (const l of lamps) bulb(...l)
}
