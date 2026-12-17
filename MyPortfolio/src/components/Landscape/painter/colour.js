/* Colours the picture: from a theme to the sky, a ramp for every range, and the same again as the water shows it. */

import { sitting } from './birds.js'
import { SHELL } from './boat.js'
import { BARK, CLEAR, LEAF, MIST, RANGES, SAIL, SCRUB, TONES, clamp, ease, spread } from './materials.js'
import { moonlit } from './moon.js'
import { bayer, noise } from './random.js'
import { stars } from './stars.js'
import { unrig } from './tackle.js'
import { SPILL } from './water.js'

const KINDS_MAX = SHELL + 12 // one more than the largest material number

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

/* The face of the sun, (u, v) from its middle in radii: where to look along its colours, 0 to 1, and how much cloud crosses
   it. Broad bands of colour wander a little, and thin streaks of cloud gather toward the bottom. */
function face(n, u, v, moon) {
  if (moon) return [moonlit(n, u, v), 0]
  const soft = (n.fbm(u * 1.5, v * 3.2, 61, 3) - 0.5) * 0.35
  return [v * 0.5 + 0.5 + soft, v > -0.25 && n.fbm(u * 1.1, v * 9, 62, 2) > 0.74 - v * 0.24 ? 0.5 : 0]
}

/* Work out every colour for this scene: the sky with sun and clouds, a ramp for each range, and the whole reflection. */
export function dye(s, c) {
  const { wide, H, shore, sun, cloud } = s
  let k = {
      dusk: 0.12, // how much sky is in the deepest shadows: too much and they match the lit side, and shapes go flat
      solid: c.solid ?? (c.dark ? 0.62 : 0.35), // how much of its own colour sunlit rock keeps
      ...Object.fromEntries(
        Object.entries(c)
          .filter(([, v]) => Array.isArray(v) || /^#/.test(v))
          .map(([key, v]) => [key, Array.isArray(v) ? v.map(rgb) : rgb(v)]),
      ),
    },
    sky = new Uint32Array(wide * shore),
    bare = new Uint32Array(wide * shore),
    plain = new Uint32Array(wide * shore), // no clouds: what land fades into behind the words, so no cloud crosses a tree
    gold = pack(rgb(c.glow)),
    STEPS = 26
  k.pool = k.sky.at(-2)

  const steps = (fn) => Array.from({ length: STEPS + 1 }, (_, i) => fn(i / STEPS)),
    air = steps((t) => along(k.sky, t)),
    disc = steps((t) => along(k.sun, t)),
    puffs = steps((t) => along(k.cloud, t)),
    at = (v, b) => clamp(Math.round(clamp(v, 0, 1) * STEPS + b), 0, STEPS)
  const glow = air.map((c) => steps((t) => mix(c, k.glow, t))),
    inked = glow.map((row) => row.map(pack)),
    veil = [0.5, 0.12].map((keep) =>
      glow.map((row, i) =>
        row.map((c) => pack(mix(puffs[clamp(Math.round(i * 1.15 - 0.15 * STEPS), 0, STEPS)], c, keep))),
      ),
    ),
    disk = disc.map(pack),
    look = noise(`${s.seed}/sun`),
    shine = disc.map((c) => pack(mix(puffs[STEPS - 4], c, 0.12)))
  for (let y = 0; y < shore; y++)
    for (let x = 0; x < wide; x++) {
      const b = bayer(x, y),
        d = Math.hypot(x - sun.x, y - sun.y) / sun.r,
        kind = cloud[y * wide + x],
        puff = kind === 3 ? 1 : kind,
        i = at(y / shore, b),
        far = clamp((Math.abs(x - sun.x) / wide) * 1.5 - 0.12, 0, 0.75)
      if (d <= 1) {
        const [tone, streak] = face(look, (x - sun.x) / sun.r, (y - sun.y) / sun.r, c.moon),
          j = at(Math.round(tone * 7) / 7, b * 0.6) // a few flat bands, dithered where they meet
        plain[y * wide + x] = streak ? blend(disk[j], inked[i][at(0.55, b)], streak) : disk[j]
        sky[y * wide + x] = puff === 2 ? shine[j] : plain[y * wide + x]
      } else {
        const ring = c.halo ? 0.2 * Math.exp(-(((d - 2.2) / 0.06) ** 2)) : 0, // ice in thin cloud bends light into a ring
          j = at(0.5 * Math.exp(-(d - 1) * 0.9) + 0.4 * Math.exp(-(d - 1) * 7) + ring, b)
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
        for (const px of [sky, plain]) px[o] = blend(px[o], disk[0], cloud[o] ? t * 0.3 : t)
      })
    : []
  const ramps = RANGES.map(({ deep }) => {
    const night = mix(k.ink, k.sky[1], k.dusk),
      ramp = [
        [k.far, k.near],
        [k.far2, k.near2],
      ].flatMap(([far, near]) => {
        const body = mix(far, near, deep),
          haze = mix(k.haze, body, (0.3 + deep * 0.7) * k.solid)
        return Array.from({ length: TONES }, (_, t) =>
          pack(t < 8 ? mix(haze, body, t / 8) : mix(body, mix(body, night, 0.52 + deep * 0.48), (t - 8) / 7)),
        )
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
    ].forEach((c, i) => {
      ramp[SHELL + i] = pack(c)
    })
    return Uint32Array.from({ length: KINDS_MAX }, (_, v) => ramp[v] ?? 0)
  })
  const deepest = H - shore,
    pool = new Uint32Array(wide * deepest),
    tint = (v, y) => {
      const depth = y / (H - shore)
      const f = 0.1 + depth * 0.24,
        c = k.pool
      return pack([
        ((v & 255) * 0.8 + c[0] * 0.2) * (1 - f) + k.tint[0] * f,
        (((v >> 8) & 255) * 0.8 + c[1] * 0.2) * (1 - f) + k.tint[1] * f,
        (((v >> 16) & 255) * 0.8 + c[2] * 0.2) * (1 - f) + k.tint[2] * f,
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
    stars: shown,
    star: disk[0],
    ramps,
    pool,
    tints,
    damp,
    haze,
    glint: pack(k.glint),
    warm: pack(k.warm),
    paper: pack(k.paper),
    page: c.paper,
    birds: [0.25, 0.5, 0.75, 1].map((f) => pack(mix(k.far, k.ink, f))),
  }
}

/* Which row of the picture the water shows at this depth, for something standing on row `base`. */
const mirrored = (s, row, base) => base - Math.round((s.shore + row - base) * 1.12)

/* A still picture, filled by `paint(pixels)`. With `times`, each pixel is blown up to a square that many pixels wide. */
export function pad(w, h, paint, times = 1) {
  const image = new ImageData(Math.max(1, w), Math.max(1, h)),
    c = new OffscreenCanvas(image.width, image.height),
    cg = c.getContext('2d', { willReadFrequently: times > 1 })
  paint(new Uint32Array(image.data.buffer))
  cg.putImageData(image, 0, 0)
  if (times === 1) return c
  const large = new OffscreenCanvas(c.width * times, c.height * times),
    lg = large.getContext('2d')
  lg.imageSmoothingEnabled = false
  lg.drawImage(c, 0, 0, large.width, large.height)
  return large
}

/* The haze colour at a strength from 0 to 1. */
const hazy = (s, a) => ((s.look.haze & 0xffffff) | (Math.round(clamp(a, 0, 1) * 255) << 24)) >>> 0

/* Rows of hull kept below the waterline, to show when the boat rides up. */
export const DIP = 4

/* Colour a piece of land, its reflection, and the mist that travels with it. */
export function colour(s, p, k) {
  const { big, shore, H } = s,
    base = s.bases[k],
    foot = Math.max(1, base - p.y),
    second = spread(p.w, p.h, 3, (x, y) => s.look.hue(x * 0.016, y * 0.03, k) * 0.8 + 0.36 * ease(0.4, 1, y / foot)),
    hued = (v, x, y) => (v < TONES && second[y * p.w + x] + bayer(x, y) * 0.16 > (k > 3 ? 0.86 : 0.72) ? v + TONES : v), // patches of the second rock colour, most at the foot
    ramp = s.look.ramps[k],
    tints = s.look.tints[k],
    from = Math.max(0, base - shore - (k === 5 ? DIP : 0)),
    rows = clamp(Math.ceil((base - p.y) / 1.12) + base - shore + 1, from + 1, H - shore) - from
  p.art = pad(
    p.w,
    p.h,
    (px) => {
      for (let o = 0; o < p.t.length; o++) if (p.t[o] !== CLEAR) px[o] = ramp[hued(p.t[o], o % p.w, (o / p.w) | 0)]
    },
    big,
  )
  p.echo = pad(
    p.w,
    rows,
    (px) => {
      for (let y = 0; y < rows; y++) {
        const j = mirrored(s, from + y, base) - p.y
        if (j >= 0 && j < p.h)
          for (let x = 0; x < p.w; x++) {
            const v = p.t[j * p.w + x]
            if (v !== CLEAR) px[y * p.w + x] = tints[(from + y) * KINDS_MAX + hued(v, x, j)]
          }
      }
    },
    big,
  )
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

/* Colour everything that does not change from frame to frame. */
export function colourAll(s) {
  const { W, H, shore, big, quiet, fade } = s,
    deep = H - shore
  s.layers.forEach((list, k) => list.forEach((p) => colour(s, p, k)))
  s.boats.forEach((b) => {
    colour(s, b, 5)
    unrig(b, s.big)
  })
  s.pads = {
    sky: pad(W, shore, (px) => px.set(s.look.sky)),
    hush: pad(W, shore, (px) => {
      for (let o = 0; o < px.length; o++)
        px[o] = ((s.look.plain[o] & 0xffffff) | (Math.min(255, quiet[o] * 16) << 24)) >>> 0
    }),
    mists: s.mists.map(
      (m, k) =>
        m &&
        pad(W, s.bases[k] + 1 - s.tops[k], (px) => {
          for (let o = 0, from = s.tops[k] * W; o < px.length; o++) px[o] = hazy(s, m[from + o] / (MIST * 1.1))
        }),
    ),
    pool: pad(W, deep, (px) => px.set(s.look.pool)),
    edge: pad(W, H, (px) => {
      for (let o = 0; o < px.length; o++)
        px[o] = ((s.look.paper & 0xffffff) | (Math.min(255, fade[o] * 16) << 24)) >>> 0
    }),
    glass: new OffscreenCanvas((W + SPILL * 2) * big, deep * big),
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
