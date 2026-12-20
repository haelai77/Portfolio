/* Colours the picture: from a theme to the sky, a ramp for every range, and the same again as the water shows it. */

import { sitting } from './birds.js'
import { SHELL } from './boat.js'
import { flow } from './falls.js'
import { BARK, CLEAR, FALL, LEAF, MIST, RANGES, SAIL, SCRUB, SNOW, brim, reach, TONES, clamp, ease, spread } from './materials.js'
import { moonlit } from './moon.js'
import { reeds } from './plants.js'
import { settle } from './snow.js'
import { bayer, noise, rng } from './random.js'
import { stars } from './stars.js'

const KINDS_MAX = SNOW + 4 // one more than the largest material number

/* Mix two packed colours. */
const blend = (a, b, t) => {
  const f = (k) => Math.round(((a >>> k) & 255) * (1 - t) + ((b >>> k) & 255) * t)
  return ((255 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0
}

/* Colours as [red, green, blue], how to mix two, and how to pack one into a number. */
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
  pack = ([r, gr, b]) => ((255 << 24) | (Math.round(b) << 16) | (Math.round(gr) << 8) | Math.round(r)) >>> 0

/* Colour part way along a list of key colours, t from 0 to 1. */
const along = (keys, t) => {
  const f = clamp(t, 0, 1) * (keys.length - 1),
    k = Math.min(keys.length - 2, f | 0)
  return mix(keys[k], keys[k + 1], f - k)
}

const STEPS = 26, // shades from one end of any of these to the other
  steps = (fn) => Array.from({ length: STEPS + 1 }, (_, i) => fn(i / STEPS)),
  at = (v, b) => clamp(Math.round(clamp(v, 0, 1) * STEPS + b), 0, STEPS) // the nearest shade, dithered by b

/* The face of the sun, (u, v) from its middle in radii: where to look along its colours, 0 to 1, and how much cloud crosses
   it. Broad bands of colour wander a little, and thin streaks of cloud gather toward the bottom. */
function face(n, u, v, moon) {
  if (moon) return [moonlit(n, u, v), 0]
  const soft = (n.fbm(u * 1.5, v * 3.2, 61, 3) - 0.5) * 0.35
  return [v * 0.5 + 0.5 + soft, v > -0.25 && n.fbm(u * 1.1, v * 9, 62, 2) > 0.74 - v * 0.24 ? 0.5 : 0]
}

/* The same for a sun in the mist: even colour from top to bottom, its foot fading into the air, and a few thin level clouds
   across it, each tapering to its ends: how far down, how far across, half its length and half its thickness. */
const WISPS = [
  [0.12, 0.5, 0.42, 0.026],
  [0.36, -0.3, 0.62, 0.042],
  [0.66, 0.25, 0.6, 0.05],
]
function misty(n, u, v) {
  const tone = v * 0.5 + 0.5 + (n.fbm(u * 1.2, v * 2.4, 61, 3) - 0.5) * 0.12
  let veil = ease(0.15, 1.05, v) * 0.62
  for (const [down, across, long, thick] of WISPS) {
    const middle = across + (n.n(down * 40, 5, 63) - 0.5) * 0.5,
      level = down + (n.fbm(u * 1.6, down * 30, 66, 2) - 0.5) * 0.1,
      ragged = 0.5 + n.fbm(u * 5, down * 40, 65, 2)
    if (Math.abs(v - level) < thick * (1 - ((u - middle) / long) ** 2) * ragged) veil = Math.max(veil, 0.45 + down * 0.4)
  }
  return [tone, veil]
}

/* A theme's colours, and from them the steps from the top of the sky to the bottom, from there to the glow, and across the sun.
   `sunAt(x, y, i)` is the sun at a point, where the sky is at step i. */
function light({ seed, shore, sun }, c) {
  const k = {
      dusk: 0.12, // how much sky is in the deepest shadows: too much and they match the lit side, and shapes go flat
      solid: c.solid ?? (c.dark ? 0.62 : 0.35), // how much of its own colour sunlit rock keeps
      ...Object.fromEntries(
        Object.entries(c)
          .filter(([, v]) => Array.isArray(v) || /^#/.test(v))
          .map(([key, v]) => [key, Array.isArray(v) ? v.map(rgb) : rgb(v)]),
      ),
    },
    grey = k.sky[0].reduce((a, b) => a + b) / 3,
    cast = mix(k.sky[0], [grey, grey, grey], 0.6).map((v) => v * 0.72), // an overcast: the top of the sky, greyer and heavier
    air = (t) => (c.rain ? mix(along(k.sky, t), cast, (1 - t) ** 1.3 * 0.6) : along(k.sky, t)), // rain has it hang from the top
    glow = steps(air).map((c) => steps((t) => mix(c, k.glow, t))),
    inked = glow.map((row) => row.map(pack)),
    disc = steps((t) => along(k.sun, t)),
    disk = disc.map(pack),
    look = noise(`${seed}/sun`)
  /* Which step of the sun a point shows, and its colour. */
  const sunAt = (x, y, i = at(y / shore, bayer(x, y))) => {
    const b = bayer(x, y),
      [tone, veil] = (c.misty && !c.moon ? misty : face)(look, (x - sun.x) / sun.r, (y - sun.y) / sun.r, c.moon),
      bands = c.misty ? 12 : 7,
      streak = c.misty ? clamp(Math.round(veil * 12 + b * 0.6) / 12, 0, 1) : veil,
      j = at(Math.round(tone * bands) / bands, b * 0.6), // flat bands, dithered where they meet: the moon's, and the step told
      f = clamp(tone, 0, 1) * STEPS,
      own = c.moon ? disk[j] : blend(disk[Math.floor(f)], disk[Math.min(STEPS, Math.floor(f) + 1)], f % 1) // the sun's own colour runs smoothly from top to bottom
    const shown = streak ? blend(own, inked[i][at(0.55, b)], streak) : own
    return [j, c.rain ? blend(shown, inked[i][at(0.3, b)], 0.5) : shown] // rain veils it with the sky
  }
  return { k, glow, inked, disc, disk, sunAt }
}

/* Only the sun, which takes no time, to show while the rest is being worked out: where it goes and a picture of it. */
export function sunAlone(s, c) {
  const { sun, shore } = s,
    { sunAt } = light(s, c),
    left = Math.floor(sun.x - sun.r),
    top = Math.floor(sun.y - sun.r),
    side = Math.ceil(sun.r * 2) + 2
  const art = pad(side, side, (px) =>
    px.forEach((_, o) => {
      const x = left + (o % side),
        y = top + Math.floor(o / side)
      const cover = clamp(sun.r - Math.hypot(x - sun.x, y - sun.y) + 0.5, 0, 1) // how much of this pixel the disc covers: a soft rim, not a stepped one
      if (y < shore && cover) px[o] = ((sunAt(x, y)[1] & 0xffffff) | (Math.round(cover * 255) << 24)) >>> 0
    }),
  )
  return { art, left, top, shown: 1 }
}

/* Lying snow at depth `deep`, in the theme's own light: a warm white where the sun or moon catches it, a white body taking a little
   of the sky, a cool blue-grey underside from the second rock colour, and the shade tone. Far off it fades into the air as the
   rock does. */
function snowy(k, c, deep) {
  const white = c.dark ? mix(mix([238, 242, 250], k.rim, 0.35), k.haze, 0.42) : [250, 250, 247],
    lit = mix(white, k.glow, c.dark ? 0.12 : 0.22),
    body = mix(white, k.sky.at(-1), 0.25),
    under = mix(body, k.near2, c.dark ? 0.5 : 0.42),
    shade = mix(k.near2, under, 0.35),
    air = mix(k.haze, k.far, 0.5)
  return [lit, body, under, shade].map((v) => mix(v, air, (1 - deep) ** 1.4 * 0.7))
}

/* The two tones of a ring that a raindrop leaves on `water`, a packed colour: the shade of its far half and the light on its
   near half. Pale water shows the shade and dark water the light, so each is pushed furthest where it has to carry the ring. */
function ringed(k, water) {
  const c = [water & 255, (water >> 8) & 255, (water >> 16) & 255],
    pale = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 150
  return [mix(c, k.ink, pale ? 0.6 : 0.5), mix(c, k.glint, pale ? 0.9 : 0.75)]
}

/* Work out every colour for this scene: the sky with sun and clouds, a ramp for each range, and the whole reflection. */
export function dye(s, c) {
  const { wide, H, shore, sun, cloud } = s,
    { k, glow, inked, disc, disk, sunAt } = light(s, c),
    sky = new Uint32Array(wide * shore),
    bare = new Uint32Array(wide * shore),
    plain = new Uint32Array(wide * shore), // no clouds: what land fades into behind the words, so no cloud crosses a tree
    gold = pack(rgb(c.glow))
  k.pool = k.sky.at(-2)
  const puffs = steps((t) => along(k.cloud, t)),
    veil = [0.5, 0.12].map((keep) =>
      glow.map((row, i) =>
        row.map((c) => pack(mix(puffs[clamp(Math.round(i * 1.15 - 0.15 * STEPS), 0, STEPS)], c, keep))),
      ),
    ),
    shine = disc.map((c) => pack(mix(puffs[STEPS - 4], c, 0.12)))
  for (let y = 0; y < shore; y++)
    for (let x = 0; x < wide; x++) {
      const b = bayer(x, y),
        d = Math.hypot(x - sun.x, y - sun.y) / sun.r,
        kind = cloud[y * wide + x],
        puff = kind === 3 ? 1 : kind,
        i = at(y / shore, b),
        far = clamp((Math.abs(x - sun.x) / wide) * 1.5 - 0.12, 0, 0.75)
      const rim = 0.5 / sun.r // half a pixel, in radii
      if (d <= 1 - rim) {
        const [j, colour] = sunAt(x, y, i)
        plain[y * wide + x] = colour
        sky[y * wide + x] = puff === 2 ? shine[j] : colour
      } else if (d < 1 + rim) {
        /* The rim: the disc and the glow just outside it, mixed by how much of the pixel the disc covers, so its outline
           is soft and round instead of stepped. */
        const glowing = inked[i][at((c.misty ? 0.98 : 0.9) * (c.rain ? 0.55 : 1), b)]
        plain[y * wide + x] = sky[y * wide + x] = blend(glowing, sunAt(x, y, i)[1], (1 + rim - d) / (2 * rim))
      } else {
        const ring = c.halo ? (c.misty ? 0.11 : 0.2) * Math.exp(-(((d - 2.2) / 0.06) ** 2)) : 0, // ice in thin cloud bends light into a ring
          warm = c.misty ? 0.62 * Math.exp(-(d - 1) * 0.55) + 0.36 * Math.exp(-(d - 1) * 4) : 0.5 * Math.exp(-(d - 1) * 0.9) + 0.4 * Math.exp(-(d - 1) * 7),
          j = at((warm + ring) * (c.rain ? 0.55 : 1), b) // its glow is dimmer through rain
        plain[y * wide + x] = inked[i][j]
        sky[y * wide + x] =
          kind === 3
            ? blend(veil[1][i][j], gold, 0.6)
            : puff
              ? blend(veil[puff - 1][i][j], inked[i][j], far)
              : inked[i][j]
      }
      {
        const j = at(d <= 1 ? 0.55 : 0.55 * Math.exp(-(d - 1) * 0.9), b)
        bare[y * wide + x] = puff ? blend(veil[puff - 1][i][j], inked[i][j], far) : inked[i][j]
      } // the sky as the water sees it: the sun itself becomes a path of light
    }
  const shown = c.moon
    ? stars(s, (o, t) => {
        for (const px of [sky, plain]) px[o] = blend(px[o], disk[0], (cloud[o] ? t * 0.3 : t) * (c.rain ? 0.12 : 1)) // rain all but hides them
      })
    : []
  const grey = pack(mix(k.haze, k.sky.at(-1), 0.5)) // the air on a wet day
  /* Falling water at a distance, from bright to a little of the rock's own colour. */
  const water = (deep, rock) => mix(k.haze, mix(k.glint, k.far, rock), 0.3 + deep * 0.7)
  const ramps = RANGES.map(({ deep }) => {
    const night = mix(k.ink, k.sky[1], k.dusk),
      ramp = [
        [k.far, k.near],
        [k.far2, k.near2],
      ].flatMap(([far, near]) => {
        const body = mix(far, near, deep),
          haze = mix(k.haze, body, (0.3 + deep * 0.7) * k.solid)
        /* Shade fades with distance, as the air in between lightens it. The sunlit tones lean toward the warm light and the
           deepest shade toward the cool second rock colour, so light and shadow differ in hue as well as in value. */
        return Array.from({ length: TONES }, (_, t) => {
          const plain = t < 8 ? mix(haze, body, t / 8) : mix(body, mix(body, night, 0.15 + deep * 0.85), (t - 8) / 7)
          if (t < 4) return pack(mix(plain, k.rim, (1 - t / 4) * (0.03 + deep * 0.06) * (c.dark ? 0.35 : 1))) // a dark sky lends little warmth
          if (t > 8) return pack(mix(plain, k.near2, ((t - 8) / 7) * 0.26 * deep))
          return pack(plain)
        })
      })
    for (let t = 0; t < TONES; t++) ramp[SAIL + t] = pack(mix(mix(along(k.sail, t / 15), k.ink, 0.16), k.haze, 0.06))
    for (let t = 0; t < TONES; t++) {
      const air = mix(k.haze, k.far, 0.8)
      ramp[LEAF + t] = ramp[SCRUB + t] = pack(mix(along(k.leaf, t / 15), air, (1 - deep) ** 1.6 * 0.88))
      ramp[BARK + t] = pack(mix(along(k.bark, (t / 15) * (deep < 1 ? 0.6 : 1)), air, (1 - deep) ** 1.6 * 0.88))
    }
    /* A colour of the boat in this scene's own light, so it belongs to the hour and the weather around it. */
    const lit = (c) =>
      mix(
        mix(
          c,
          c.map((v, i) => (v * k.haze[i]) / 255),
          0.6,
        ),
        k.near,
        0.08,
      )
    const shell = mix(lit([232, 222, 200]), k.far, 0.36),
      straw = mix(lit(k.straw ?? [222, 184, 120]), k.far, 0.16),
      [dim, body, bright] = k.dragon ?? [
        [132, 22, 34],
        [196, 34, 38],
        [232, 82, 62],
      ]
    ;[
      shell,
      mix(shell, k.ink, 0.45),
      mix([140, 230, 215], k.haze, 0.15), // the robot's eyes, and the gold of the lit windows below, give their own light
      straw,
      mix(straw, k.ink, 0.45),
      lit([250, 245, 232]),
      lit([38, 128, 72]),
      lit(k.red ?? [196, 34, 38]),
      lit(dim),
      mix([246, 200, 78], k.far, 0.05),
      lit(bright),
      lit(body),
      lit(mix(k.red ?? [196, 34, 38], [0, 0, 0], 0.33)),
      lit([98, 106, 118]),
      lit([242, 207, 74]),
      lit([176, 143, 38]),
      lit([232, 112, 154]),
      lit([168, 68, 106]),
    ].forEach((c, i) => {
      ramp[SHELL + i] = pack(c)
    })
    ramp[FALL] = pack(water(deep, 0.42))
    if (c.snow) snowy(k, c, deep).forEach((c, i) => (ramp[SNOW + i] = pack(c)))
    if (c.rain) ramp.forEach((v, i) => (ramp[i] = blend(v, grey, (1 - deep) ** 2 * 0.62))) // rain greys far land into the sky
    return Uint32Array.from({ length: KINDS_MAX }, (_, v) => ramp[v] ?? 0)
  })
  const deepest = H - shore,
    pool = new Uint32Array(wide * deepest),
    [own, lent] = c.rain ? [0.62, 0.38] : [0.8, 0.2], // how much of itself a colour keeps in the water, and how much the water lends it: rain softens it
    tint = (v, y) => {
      const depth = y / (H - shore)
      const f = 0.1 + depth * 0.24,
        c = k.pool
      return pack([
        ((v & 255) * own + c[0] * lent) * (1 - f) + k.tint[0] * f,
        (((v >> 8) & 255) * own + c[1] * lent) * (1 - f) + k.tint[1] * f,
        (((v >> 16) & 255) * own + c[2] * lent) * (1 - f) + k.tint[2] * f,
      ])
    }
  for (let y = 0; y < H - shore; y++)
    for (let x = 0; x < wide; x++) {
      const up = Math.max(0, shore - 1 - Math.round(y * 1.25))
      pool[y * wide + x] = tint(bare[up * wide + x], y)
    }
  const haze = pack(k.haze),
    tints = ramps.map((ramp) => {
      const all = new Uint32Array(deepest * KINDS_MAX)
      for (let y = 0; y < deepest; y++)
        ramp.forEach((c, v) => {
          all[y * KINDS_MAX + v] = tint(c, y)
        })
      return all
    }),
    damp = Uint32Array.from({ length: deepest }, (_, y) => tint(haze, y)) // every colour as the water shows it, row by row
  return {
    hue: noise(`${s.seed}/hue`).n,
    sky,
    plain,
    stars: c.rain ? [] : shown, // none flare through rain
    star: disk[0],
    ramps,
    falls: RANGES.map(({ deep }) => [pack(water(deep, 0.12)), pack(water(deep, 0.68))]),
    pool,
    tints,
    damp,
    haze,
    glint: pack(k.glint),
    rim: pack(k.rim),
    rimmed: c.dark ? 0.35 : 1, // how strongly sunlit edges catch the rim colour: faint under a dark sky
    lanterns: c.lanterns,
    snow: c.snow,
    rain: c.rain,
    streak: c.rain && [mix(k.glint, k.haze, 0.3), mix(k.ink, k.haze, 0.3)].map((v) => css(pack(v))), // a streak's light run and the shade beside it
    ring: c.rain && ringed(k, tint(pack(k.pool), deepest >> 1)).map(pack), // against the open water half way down
    lights: c.lights && { dark: !!c.dark, warm: c.lights === 'warm' }, // string lights, warm white or Christmas colours; they glow more under a dark sky
    flake: c.snow && css(pack(snowy(k, c, 1)[0])),
    warm: pack(k.warm),
    paper: pack(k.paper),
    page: c.paper,
    birds: [0.25, 0.5, 0.75, 1].map((f) => pack(mix(k.far, k.ink, f))),
  }
}

/* Which row of the picture the water shows at this depth, for something standing on row `base`; to part of a row on a `fine` grid. */
export const mirrored = (s, row, base, fine = 1) => base - Math.round((s.shore + row - base) * 1.12 * fine) / fine

/* A still picture, filled by `paint(pixels)`. With `times`, each pixel becomes a square that many pixels wide. */
export function pad(w, h, paint, times = 1) {
  const image = new ImageData(Math.max(1, w), Math.max(1, h)),
    c = new OffscreenCanvas(image.width, image.height),
    cg = c.getContext('2d', { willReadFrequently: times > 1 })
  paint(new Uint32Array(image.data.buffer))
  cg.putImageData(image, 0, 0)
  if (times === 1) return c
  const large = new OffscreenCanvas(Math.ceil(c.width * times), Math.ceil(c.height * times)),
    lg = large.getContext('2d')
  lg.imageSmoothingEnabled = false
  lg.drawImage(c, 0, 0, large.width, large.height)
  return large
}

/* The haze colour at a strength from 0 to 1. */
const hazy = (s, a) => ((s.look.haze & 0xffffff) | (Math.round(clamp(a, 0, 1) * 255) << 24)) >>> 0

/* Rows of hull kept below the waterline, to show when the boat rides up. */
export const DIP = 4

/* Boulders lying along the foot of a rock `w` pixels wide: big ones where it breaks off, each with small ones round it, and a few
   standing alone further out. `near` is how far in front of the waterline each lies: never far, or the boat would sail into them.
   Far ones come first. */
function heap(r, w, solid, U) {
  const found = [],
    drop = (x, size, near) =>
      found.push({
        x,
        size,
        near,
        id: r() * 90,
        corners: [-1, -0.62 + r() * 0.2, -0.2 + r() * 0.3, 0.35 + r() * 0.3, 1], // across it, where its faces meet
        tall: [0, 0.3 + r() * 0.25, 0.42 + r() * 0.3, 0.2 + r() * 0.25, 0].map((v) => v * size),
      }),
    group = (x, size, near) => {
      drop(x, size, near)
      for (let i = r() * 3; i > 0; i--)
        drop(x + (r() - 0.5) * size * 2.4, size * (0.25 + r() * 0.3), near + r() * U)
    }
  for (let x = 0; x <= w; x++) {
    const way = solid(x - 1) - solid(x) // 1 where the rock ends, -1 where it starts
    if (way) {
      group(x - way * 3 * U, (11 + r() * 6) * U, r() * 1.5 * U)
      if (r() < 0.75) group(x + way * (20 + r() * 20) * U, (5 + r() * 6) * U, (1 + r() * 2) * U)
    } else if (solid(x) && r() < 0.016 / U) group(x, (5 + r() * 8) * U, r() * 1.5 * U)
  }
  return found.sort((a, b) => a.near - b.near)
}

/* Stand the nearest land in the water: its foot is ragged, boulders lie along it, and everything is a little darker, being wet,
   where it meets the surface. Mist hides the foot of the rest. `dips` keeps how far below the waterline each column now reaches. */
function ground(s, p, k) {
  p.dips = new Uint8Array(p.w)
  const U = s.H / 300,
    base = s.bases[k] - p.y
  if (k !== 4 || base > p.h || base < 1) return
  const side = Math.ceil(56 * U), // room for what lies beyond the rock
    w = p.w + side * 2,
    h = Math.max(p.h, base + Math.ceil(16 * U)),
    t = new Uint8Array(w * h).fill(CLEAR),
    loose = new Uint8Array(w * h), // which pixels are boulder
    dips = new Uint8Array(w),
    { n } = noise(`${s.seed}/boulders`),
    solid = (x) => +(x >= 0 && x < p.w && p.t[(base - 1) * p.w + x] !== CLEAR)
  for (let y = 0; y < p.h; y++) t.set(p.t.subarray(y * p.w, (y + 1) * p.w), y * w + side)
  for (let x = 0; x < p.w; x++) {
    if (!solid(x)) continue
    const dip = (dips[x + side] = Math.round(clamp(n(x / (11 * U), 3) * 1.5 - 0.35, 0, 1) * 5 * U))
    for (let y = base; y < base + dip; y++) t[y * w + x + side] = p.t[(y - dip) * p.w + x]
  }
  for (const { x: mid, size, near, corners, tall, id } of heap(rng(`${s.seed}/boulders`, Math.round(p.x)), p.w, solid, U)) {
    const face = (u) => clamp(corners.findIndex((c) => c >= u) - 1, 0, 3),
      from = mid + side - size
    for (let x = Math.max(0, Math.ceil(from)); x < Math.min(w, from + size * 2); x++) {
      const u = (x - from) / size - 1,
        f = face(u),
        part = (u - corners[f]) / (corners[f + 1] - corners[f]),
        top = Math.round(base + near - tall[f] - (tall[f + 1] - tall[f]) * part),
        foot = Math.min(h - 1, Math.round(base + near + Math.sqrt(1 - u * u) * size * 0.14))
      for (let y = Math.max(0, top); y < foot; y++) {
        const down = (y - top) / (foot - top),
          lean = u - ((y - top) / size) * 0.35 + (n(y / (3 * U), id) - 0.5) * 0.12, // the edges between faces slant
          tone = [5, 3, 8, 12][face(clamp(lean, -0.99, 1))] + (down < 0.18 ? -2 : down * 3)
        t[y * w + x] = clamp(Math.round(tone + (n(x / (2.5 * U), y / (2 * U), id) - 0.5) * 4), 0, 14)
        loose[y * w + x] = 1
      }
      dips[x] = Math.max(dips[x], foot - base)
    }
  }
  marsh(t, w, h, rng(`${s.seed}/reeds`, Math.round(p.x)), base, dips, side, p.x > s.W / 2, U)
  for (let x = 0; x < w; x++) {
    const line = base + dips[x],
      wet = Math.round((0.5 + n(x / (5 * U), 7) * 2) * U)
    for (let y = line - wet; y < line; y++) if (t[y * w + x] < TONES) t[y * w + x] = Math.min(14, t[y * w + x] + 4)
  }
  Object.assign(p, { t, w, h, dips, loose, x: p.x - side })
}

/* Reeds in the shallows at a rock's ends, thickest at the end facing open water, which is on the left of a rock on the `right`.
   Lowers `dips`, where each column meets the water, to their feet. */
function marsh(t, w, h, r, base, dips, side, right, U) {
  let lo = side,
    hi = w - side - 1
  while (lo < hi && t[(base - 1) * w + lo] === CLEAR) lo++
  while (hi > lo && t[(base - 1) * w + hi] === CLEAR) hi--
  for (const [part, size, many, chance] of [
    [0.02, 27, 26, 0.75],
    [0.16, 19, 14, 0.6],
    [0.8, 22, 18, 0.5],
  ]) {
    if (r() > chance) continue
    const x = Math.round(lo + (hi - lo) * (right ? part : 1 - part)),
      reach = Math.round(24 * U),
      foot = Math.min(h - 1, base + Math.round(7 * U))
    reeds(t, w, h, r, x, base + Math.round(3 * U), size * U, Math.round(many * Math.max(1, U)), U)
    for (let a = Math.max(0, x - reach); a < Math.min(w, x + reach); a++) {
      let b = foot
      while (b >= base && t[b * w + a] === CLEAR) b--
      dips[a] = Math.max(dips[a], b - base + 1)
    }
  }
}

/* Take the hardest corners off the outline of everything in a piece's colours `px`, rock and plants alike, and only a
   little: a pixel that juts out, bare on two sides or more, lets some of what is behind it show, and an empty pixel tucked
   into a step takes a trace of its neighbour's colour. Edges that run straight stay crisp. */
function soften(p, px) {
  const { t, w, h } = p,
    there = (x, y) => x >= 0 && x < w && y >= 0 && y < h && t[y * w + x] !== CLEAR,
    CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]],
    thin = (c, a) => ((c & 0xffffff) | (a << 24)) >>> 0,
    was = px.slice()
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = y * w + x,
        full = t[o] !== CLEAR
      for (const [a, b] of CORNERS) {
        /* A step in a thick edge: an empty pixel in the crook of three full ones is part filled, and a full pixel
           standing out from three empty ones, with the piece carrying on behind it, is part cleared. A twig one pixel
           wide has neither, so it keeps every pixel whole. */
        const [side, up, across] = [there(x + a, y), there(x, y + b), there(x + a, y + b)]
        if (!full && side && up && across) px[o] = thin(was[o + a], 64)
        else if (full && !side && !up && !across && there(x - a, y) && there(x, y - b) && there(x - a, y - b)) px[o] = thin(was[o], 176)
        else continue
        break
      }
    }
}

/* Colour a piece of land, its reflection, and the mist that travels with it. */
export function colour(s, p, k) {
  if (!p.dips && k < 5) ground(s, p, k)
  const { big, shore, H } = s,
    { fine } = p,
    base = s.bases[k],
    foot = Math.max(1, base - p.y),
    second = spread(p.w, p.h, 3 * fine, (x, y) => s.look.hue((x / fine) * 0.016, (y / fine) * 0.03, k) * 0.8 + 0.36 * ease(0.4, 1, y / fine / foot)),
    hued = (v, x, y) => (v < TONES && !p.loose?.[y * p.w + x] && second[y * p.w + x] + bayer(x, y) * 0.16 > (k > 3 ? 0.86 : 0.72) ? v + TONES : v), // patches of the second rock colour, most at the foot, dithered where they meet the first
    ramp = s.look.ramps[k],
    tints = s.look.tints[k],
    foam = noise(`${s.seed}/foam`).n,
    from = Math.max(0, base - shore - (k === 5 ? DIP : 0)),
    rows = clamp(Math.ceil((base - p.y) / 1.12) + base - shore + 1 + (p.dips ? 2 * Math.max(...p.dips) : 0), from + 1, H - shore) - from
  const lit = lighting(s, p, k),
    snow = s.look.snow && k < 5 ? (p.snow ??= settle(s, p, k)) : null, // the step of lying snow on each pixel, kept with the piece as no colour changes it
    tone = snow ? (v, x, y) => (snow[y * p.w + x] ? SNOW + snow[y * p.w + x] - 1 : hued(v, x, y)) : hued
  p.art = pad(
    p.w,
    p.h,
    (px) => {
      for (let o = 0; o < p.t.length; o++) if (p.t[o] !== CLEAR) px[o] = lit(o, ramp[hued(p.t[o], o % p.w, (o / p.w) | 0)])
      /* A slight grain on rock and bark, as the sky has: each pixel a touch darker or lighter in a fine ordered pattern. */
      for (let o = 0; o < p.t.length; o++) {
        const v = p.t[o]
        if (v >= LEAF && !(v >= BARK && v < SAIL)) continue
        const b = bayer(o % p.w, (o / p.w) | 0)
        px[o] = blend(px[o], b > 0 ? 0xff000000 : 0xffffffff, Math.abs(b) * 0.08)
      }
      if (snow) for (let o = 0; o < p.t.length; o++) if (snow[o]) px[o] = ramp[SNOW + snow[o] - 1]
      if (k < 5 && s.W >= s.H) soften(p, px) // not on a phone held upright, where so few pixels make each thing that it only blurs them
    },
    big / fine,
  )
  p.echo = pad(
    p.w,
    rows * fine,
    (px) => {
      for (let x = 0; x < p.w; x++) {
        const line = base + (p.dips?.[x] ?? 0) // where this column meets the water
        for (let o = x, y = from; o < px.length; o += p.w, y += 1 / fine) {
          if (k < 5 && y < line - shore) continue // only the boat's goes on above the waterline, for when it rides up
          const j = (Math.min(k < 5 ? line - 1 / fine : H, mirrored(s, y, line, fine)) - p.y) * fine
          if (j < 0 || j >= p.h) continue
          const v = p.t[j * p.w + x]
          if (v === CLEAR || (s.look.rain && foam((p.x + x / fine) * 0.04, y * 0.8, 9) > 0.64)) continue // rain breaks it into dashes
          const lapped = k === 4 && y === line - shore && foam(x * 0.16) > 0.5
          px[o] = lapped ? s.look.glint : tints[(y | 0) * KINDS_MAX + tone(v, x, j)]
        }
      }
    },
    big / fine,
  )
  if (k === 3) p.flow = flow(p, s.look.falls[k], (H / 300) * fine, (w, h, paint) => pad(w, h, paint, big / fine))
  for (const v of p.veils ?? [])
    v.art = pad(
      v.w,
      v.h,
      (px) =>
        v.m.forEach((m, o) => {
          px[o] = hazy(s, m / 16)
        }),
      big,
    )
}

/* The one light on a piece, as a function from a pixel and its colour to the colour it shows: rock catches a warm rim along
   its edges that face the sun and along its top. Leaves and bark are left as they are. */
function lighting(s, p, k) {
  const { t, w, fine } = p,
    deep = RANGES[k]?.deep ?? 1,
    rim = s.look.rim,
    strong = (0.12 + deep * 0.2) * s.look.rimmed,
    toward = s.sun.x // the sun's side of each pixel decides which edge is lit
  if (k > 4) return (o, c) => c
  return (o, c) => {
    const v = t[o]
    if (v >= LEAF) return c
    const x = o % w,
      up = o >= w * fine ? t[o - w * fine] : CLEAR,
      way = p.x + x / fine < toward ? fine : -fine,
      side = x + way >= 0 && x + way < w ? t[o + way] : CLEAR,
      near = side === CLEAR || up === CLEAR,
      next = !near && (x + way * 2 < 0 || x + way * 2 >= w || t[o + way * 2] === CLEAR)
    if ((near || next) && v % TONES < 7) return blend(c, rim, near ? strong : strong * 0.5) // only rock already in the light
    return c
  }
}

/* The waves the foot of the picture breaks up into, rolling toward us: two `sheets` of the page's colour in long, gently
   waving level bands, each joining up with itself at every edge so it can roll down and drift sideways for ever; and a
   `veil` that brings them in from nothing at the top to full strength lower down, where they close up into the page. */
const FOOT = (H) => Math.floor(H * 0.64) // the row where the foot of a picture, and its waves, begin

function swells(s) {
  const { W, H } = s,
    top = FOOT(H), // the waves start faint and build right down to the last rows, so nothing about the foot is sudden
    h = H - top,
    soak = noise(`${s.seed}/edge`).n,
    band = (x, y, i) => {
      const Y = y + Math.sin(x * 0.021 + i * 2) * 2.5 // crests bow a little along their length
      return (soak(x * 0.006, Y * 0.11, 3 + i * 4) - 0.5) * 1.7 + (soak(x * 0.016, Y * 0.2, 4 + i * 4) - 0.5) * 0.5
    }
  return {
    sheets: [0, 1].map((i) =>
      pad(W, h, (px) => {
        for (let y = 0; y < h; y++)
          for (let x = 0; x < W; x++) {
            const across = (b) => (band(x, b, i) * (W - x) + band(x - W, b, i) * x) / W,
              v = (across(y) * (h - y) + across(y - h) * y) / h, // the same at opposite edges
              a = Math.round(clamp(v * 1.6, 0, 1) ** 1.2 * 255) // soft-edged, unlike the still parts: these glide
            px[y * W + x] = ((s.look.paper & 0xffffff) | (a << 24)) >>> 0
          }
      }),
    ),
    /* Where the page has taken over, glimmers of the water show through it in the waves' own shapes: this is how much,
       by row. None at the very foot, where the picture must be all page. */
    glint: pad(W, h, (px) => {
      for (let x = 0; x < W; x++) {
        const [from, gone] = reach(x, W, s.calm)
        for (let y = 0; y < h; y++) {
          const foot = clamp(((y + top) / H - from) / (gone - from), 0, 1)
          px[y * W + x] = (Math.round(Math.min(1, foot * 3, (1 - foot) * 2.2) * 0.8 * 255) << 24) >>> 0
        }
      }
    }),
    veil: pad(1, h, (px) => {
      for (let y = 0; y < h; y++) {
        const foot = clamp(((y + top) / H - 0.72) / 0.28, 0, 1) // the waves begin a little below where the foot does
        px[y] = (Math.round(ease(0, 1, foot) * 0.85 * 255) << 24) >>> 0
      }
    }),
  }
}

/* Colour everything else that does not change from frame to frame. */
export function pads(s) {
  const { W, H, shore, big, quiet, fade } = s,
    deep = H - shore,
    thick = s.look.rain ? 1.45 : 1 // rain thickens the mist at the foot of each range
  return {
    sky: pad(W, shore, (px) => px.set(s.look.sky)),
    hush: pad(W, shore, (px) => {
      for (let o = 0; o < px.length; o++)
        px[o] = ((s.look.plain[o] & 0xffffff) | (Math.min(255, quiet[o] * 16) << 24)) >>> 0
    }),
    mists: s.mists.map(
      (m, k) =>
        m &&
        pad(W, s.bases[k] + 1 - s.tops[k], (px) => {
          for (let o = 0, from = s.tops[k] * W; o < px.length; o++) px[o] = hazy(s, (m[from + o] / (MIST * 1.1)) * thick)
        }),
    ),
    pool: pad(W, deep, (px) => px.set(s.look.pool)),
    swell: swells(s),
    edge: pad(W, H, (px) => {
      for (let o = 0; o < W * FOOT(H); o++) px[o] = ((s.look.paper & 0xffffff) | (fade[o] << 24)) >>> 0
    }),
    /* The rows where the waves roll are kept apart, as the painter cuts moving glimmers out of them. */
    foot: pad(W, H - FOOT(H), (px) => {
      for (let o = 0; o < px.length; o++) px[o] = ((s.look.paper & 0xffffff) | (fade[o + W * FOOT(H)] << 24)) >>> 0
    }),
    /* The right side's rim, turned round for the left side, which lies wherever the side panel ends. Each row has taken
       out of it what the picture there has faded by already at its top, or that would thin twice; and the lower rows,
       where the bottom corner fades, borrow the rim of the rows above them. */
    side: pad(brim(W) * 3, H, (px) => {
      const w = brim(W) * 3, // room for the rim at its widest
        clear = Math.floor(H * 0.45) // above this row no corner's fade has begun
      for (let y = 0; y < H; y++) {
        const row = (y < clear ? y : clear - 1 - ((y - clear) % (clear - brim(W) * 4))) * W,
          inner = fade[row + W - 1 - w]
        for (let x = 0; x < w; x++) {
          const a = inner < 255 ? Math.round(((fade[row + W - 1 - x] - inner) / (255 - inner)) * 255) : 0
          px[y * w + x] = ((s.look.paper & 0xffffff) | (Math.max(0, a) << 24)) >>> 0
        }
      }
    }),
    damp: s.mists.map(
      (m, k) =>
        m &&
        pad(W, deep, (px) => {
          for (let y = Math.max(0, s.bases[k] - shore); y < deep; y++) {
            const up = mirrored(s, y, s.bases[k])
            if (up < 0) break
            for (let x = 0; x < W; x++) {
              const a = m[up * W + x] / (MIST * 1.1)
              if (a) px[y * W + x] = ((s.look.damp[y] & 0xffffff) | (Math.round(Math.min(1, a) * 255) << 24)) >>> 0
            }
          }
        }),
    ),
    sitting: sitting(s),
    drift:
      s.mist &&
      pad(
        s.long,
        s.tall,
        (px) =>
          s.mist.forEach((v, o) => {
            if (v > 0.12) px[o] = hazy(s, Math.min(0.66, Math.ceil((v - 0.12) * 4) * 0.165))
          }),
        big,
      ),
  }
}

/* A packed colour as CSS. */
export const css = (c) => `rgb(${c & 255} ${(c >>> 8) & 255} ${(c >>> 16) & 255})`
