/* The pictures and diagrams in "How it's made": each shows one step of the painting, made by the painter's own code from the seed
   and colours now on the page. Lengths are in painted pixels, 320 x 180 of them. */

import { perches, sizeAt, spread } from './birds.js'
import { HUES } from './boat.js'
import { climb, route, suit } from './climber.js'
import { colour, css, dye, pad } from './colour.js'
import { drops, falling, flow, pour, spring } from './falls.js'
import { makeFlock } from './flock.js'
import { JOBS, clouds, compose } from './land.js'
import { BARK, CLEAR, FALL, LEAF, SAIL, SCRUB, SPEED, TONES, clamp, cut, ease } from './materials.js'
import { HABIT_NAMES, pine, pixelled } from './pine.js'
import { hash, noise, rng } from './random.js'
import { bushes, crown, massif, paintRock } from './rock.js'
import { sparkle } from './water.js'

const W = 320,
  H = 180,
  BIG = 4, // canvas pixels in one painted pixel
  U = H / 300

let g = null // the brush
let still = false // the visitor prefers no movement: show each step finished
let draw = null // draws the step on show, `t` seconds in
let began = 0
let land = null // the land for one seed, or the wait for it
let asked = 0 // counts the steps asked for, so one that is ready too late is dropped

/* ---- Small drawing tools, in painted pixels ---- */

const box = (c, x, y, w, h, to = g) => {
  to.fillStyle = c
  to.fillRect(x * BIG, y * BIG, w * BIG, h * BIG)
}

const words = (c, text, x, y, { size = 10, bold = false, align = 'left' } = {}) => {
  g.fillStyle = c
  g.font = `${bold ? 600 : 400} ${size * BIG}px system-ui, sans-serif`
  g.textAlign = align
  g.fillText(text, x * BIG, y * BIG)
}

const line = (c, points, wide = 1) => {
  g.strokeStyle = c
  g.lineWidth = wide * BIG
  g.lineJoin = 'round'
  g.beginPath()
  points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * BIG, y * BIG))
  g.stroke()
}

const arrow = (c, x, y, long) => {
  line(c, [
    [x, y],
    [x + long, y],
  ])
  line(c, [
    [x + long - 3, y - 3],
    [x + long, y],
    [x + long - 3, y + 3],
  ])
}

/* A whole number with commas. */
const long = (n) => Math.round(n).toLocaleString('en-GB')

/* A caption on a plate of paper, so it can be read over any picture. */
const caption = (colours, text) => {
  g.font = `600 ${10 * BIG}px system-ui, sans-serif`
  box(colours.paper, 8, 8, g.measureText(text).width / BIG + 12, 17)
  words(colours.text, text, 14, 20, { bold: true })
}

/* A picture of its own canvas, for wiping from one to the next. */
function kept(paint) {
  const c = new OffscreenCanvas(W * BIG, H * BIG)
  paint(c.getContext('2d'))
  return c
}

/* Show `art` from the left edge up to `t`, a part of the width. */
const wipe = (art, t) => {
  const w = Math.round(W * clamp(t, 0, 1)) * BIG
  if (w) g.drawImage(art, 0, 0, w, H * BIG, 0, 0, w, H * BIG)
}

/* ---- The small landscape ---- */

/* The plan of the landscape and the colours for it, without any land: quick. */
function planned(seed, colours) {
  const { shore, sun } = compose(seed, W, H, true),
    s = { seed, W, H, wide: W, big: BIG, shore, sun, cloud: clouds(seed, W, H, sun, shore, U, true) }
  s.look = dye(s, colours)
  return s
}

/* Have a maker paint the land for a seed, while the first steps are being read. Resolves to everything it painted. */
function askLand(seed) {
  if (land?.seed === seed) return land.done
  const { port1, port2 } = new MessageChannel(),
    maker = new Worker(new URL('./maker.js', import.meta.url), { type: 'module' }),
    all = { pieces: [] }
  maker.postMessage(port1, [port1])
  const done = new Promise((resolve) => {
    let heard = 0
    port2.onmessage = ({ data }) => {
      const { pieces, ...rest } = data.land
      all.pieces.push(...pieces)
      Object.assign(all, rest)
      if (++heard < JOBS.length) return
      maker.terminate()
      resolve(all)
    }
  })
  JOBS.forEach((_, job) => port2.postMessage({ seed, W, H, calm: true, job }))
  land = { seed, done }
  return done
}

/* The landscape in one set of colours: the sky, the water, and its pieces ready to slide. */
async function coloured(seed, colours) {
  const { pieces, bases, boats } = await askLand(seed),
    s = { ...planned(seed, colours), bases }
  s.pieces = pieces.map((p) => ({ ...p })).sort((a, b) => a.k - b.k || b.x - a.x)
  s.boat = { ...boats[0] }
  s.pieces.forEach((p) => colour(s, p, p.k))
  colour(s, s.boat, 5)
  s.sky = pad(W, s.shore, (px) => px.set(s.look.sky), BIG)
  s.pool = pad(W, H - s.shore, (px) => px.set(s.look.pool), BIG)
  s.water = new OffscreenCanvas(W * BIG, (H - s.shore) * BIG)
  return s
}

/* Draw it with its first `parts` layers (the boat is the sixth), sailed along by `sail`. The water lies flat if `t` is null. */
function view(s, to = g, parts = 6, sail = 0, t = 0) {
  const { water } = s,
    w = water.getContext('2d'),
    shown = s.pieces.filter((p) => p.k < parts).map((p) => [p, p.k, sail * SPEED[p.k]])
  if (parts > 5) shown.push([s.boat, 5, 0])
  to.drawImage(s.sky, 0, 0)
  w.drawImage(s.pool, 0, 0)
  for (const [p, k, gone] of shown) w.drawImage(p.echo, (p.x - gone) * BIG, Math.max(0, s.bases[k] - s.shore) * BIG)
  to.drawImage(water, 0, s.shore * BIG)
  for (let y = 0; y < water.height; y += BIG) {
    const push = t === null ? 0 : Math.sin((y / BIG) * 0.7 - t * 1.6) * (0.5 + (y / water.height) * 2.5) * (BIG / 2)
    to.drawImage(water, 0, y, water.width, BIG, push, s.shore * BIG + y, water.width, BIG)
  }
  for (const [p, k, gone] of shown) stand(s, p, k, gone, to)
}

/* Draw one piece of land, or the boat, whose hull goes on below the water. */
function stand(s, p, k, gone = 0, to = g) {
  const above = (k === 5 ? Math.min(p.h, s.bases[k] - p.y) : p.h) * BIG
  to.drawImage(p.art, 0, 0, p.art.width, above, (p.x - gone) * BIG, p.y * BIG, p.art.width, above)
}

/* A simple bird, beating its wings. */
function flier(c, x, y, size, beat) {
  const lift = Math.sin(beat) * size * 0.5
  line(
    c,
    [
      [x - size, y - lift],
      [x - size * 0.4, y - lift * 0.6 - size * 0.15],
      [x, y],
      [x + size * 0.4, y - lift * 0.6 - size * 0.15],
      [x + size, y - lift],
    ],
    Math.max(1, size * 0.22),
  )
}

/* The three rules of flocking, each acted out by one bird among its neighbours. */
function rules(colours) {
  const { text, accent, paper, near2 } = colours,
    bird = (c, x, y, way) => {
      g.save()
      g.translate(x * BIG, y * BIG)
      g.rotate(way)
      g.fillStyle = c
      g.beginPath()
      for (const [i, [a, b]] of [
        [7, 0],
        [-5, 4.5],
        [-2.5, 0],
        [-5, -4.5],
      ].entries())
        g[i ? 'lineTo' : 'moveTo'](a * BIG, b * BIG)
      g.fill()
      g.restore()
    },
    panels = [
      [
        'Keep apart',
        'Too close? Turn off.',
        [
          [-12, -9, -0.4],
          [10, -14, -0.2],
          [-6, 16, 0.2],
        ],
        [0, 0, -0.1],
        [13, 9, 0.5],
      ],
      [
        'Match direction',
        'Go the way they go.',
        [
          [-24, -20, -0.7],
          [14, -22, -0.8],
          [-20, 18, -0.6],
          [22, 12, -0.7],
        ],
        [0, 0, 0.7],
        [0, 0, -0.7],
      ],
      [
        'Stay together',
        'Head for the middle.',
        [
          [8, -26, 0],
          [26, -14, 0],
          [24, 8, 0],
          [8, -4, 0],
        ],
        [-30, 22, 0.1],
        [-4, -2, -0.6],
      ],
    ]
  return (t) => {
    const go = ease(1, 3.2, t % 5.5)
    box(paper, 0, 0, W, H)
    panels.forEach(([name, how, others, from, to], i) => {
      const X = 57 + i * 103,
        Y = 78,
        [x, y, way] = from.map((v, k) => v + (to[k] - v) * go)
      box(colours.sky.at(-1), X - 47, 22, 94, 112)
      for (const [a, b, turn] of others) {
        if (i === 2)
          line(
            near2,
            [
              [X + x, Y + y],
              [X + a, Y + b],
            ],
            0.5,
          )
        bird(near2, X + a, Y + b, turn)
      }
      if (i === 0) {
        g.strokeStyle = accent
        g.lineWidth = 0.6 * BIG
        g.beginPath()
        g.arc((X + x) * BIG, (Y + y) * BIG, 20 * BIG, 0, 7)
        g.stroke()
      }
      bird(accent, X + x, Y + y, way)
      words(text, name, X, 149, { bold: true, align: 'center' })
      words(text, how, X, 161, { size: 9, align: 'center' })
    })
  }
}

/* Draw the pine of the two tree steps with any brush and pens. With `small`, return it on the pixel grid as well. */
function storyPine(to, seed, pens, small) {
  const r = rng(seed, 'story'),
    kind = HABIT_NAMES[(r() * HABIT_NAMES.length) | 0],
    [x, y, tall] = [W / 2, H - 10, 118],
    source = () => rng(`${seed}/pine`, 'story')
  pine(to, source(), x * BIG, y * BIG, tall * BIG, -1, pens, BIG * 0.3, kind)
  return small ? pixelled(source(), x, y, tall, -1, kind) : null
}

/* ---- The steps: given the seed and colours, get ready and return how to draw each ---- */

const STEPS = {
  /* The finished landscape, sailing gently. */
  async whole(seed, colours) {
    const s = await coloured(seed, colours)
    return (t) => view(s, g, 6, 10 - 10 * Math.cos(t * 0.25), t)
  },

  /* The seed mixed into one number a letter at a time, as in `hash`, and how much one different letter changes it. Like the
     next three, it plays once and stays, so it can be read at any speed. */
  seed(seed, colours) {
    const { text, accent, paper } = colours,
      all = [...`${seed}/karst`],
      upTo = (n) => long(hash(all.slice(0, n).join(''))),
      code = (n) => all[n - 1].codePointAt(0),
      changed = seed.slice(0, -1) + (seed.endsWith('6') ? '7' : '6'),
      rows = [
        ['Start', '', upTo(0)],
        ...[1, 2, 3].map((n) => [all[n - 1], code(n), upTo(n)]),
        ['…', '…', '…'],
        [all.at(-1), code(all.length), upTo(all.length)],
      ],
      short = (name) => (name.length > 16 ? `${name.slice(0, 15)}…` : name)
    return (t) => {
      box(paper, 0, 0, W, H)
      ;['Letter', 'Its code', 'Number so far'].forEach((name, i) => words(text, name, 14 + i * 76, 18, { bold: true }))
      rows.forEach(([letter, number, total], i) => {
        const y = 35 + i * 15,
          last = i === rows.length - 1
        g.globalAlpha = t < i * 1.3 ? 0.2 : 1 // rows still to come wait faintly, so the table never looks half empty
        words(accent, letter, 14, y, { size: 11, bold: true })
        words(text, number, 90, y, { size: 11 })
        words(last ? accent : text, total, 166, y, { size: 11, bold: last })
        g.globalAlpha = 1
      })
      g.globalAlpha = t < 9 ? 0.2 : 1
      words(text, 'Change one letter and it all changes:', 14, 136, { bold: true })
      ;[seed, changed].forEach((name, i) => {
        g.globalAlpha = t < 10 + i * 1.3 ? 0.2 : 1
        const y = 153 + i * 16
        words(text, short(name), 14, y, { size: 11 })
        arrow(text, 128, y - 4, 26)
        words(accent, long(hash(`${name}/karst`)), 166, y, { size: 11, bold: true })
      })
      g.globalAlpha = 1
    }
  },

  /* That number counted up and scrambled into random ones, as in `rng`. */
  random(seed, colours) {
    const { text, accent, paper } = colours,
      r = rng(seed, 'karst'),
      start = hash(`${seed}/karst`),
      rows = ['water', 'cliff', 'gap'].map((use, i) => [(start + (i + 1) * 0x6d2b79f5) % 2 ** 32, r(), use]),
      heads = [
        ['1. Count up', 'add 1,831,565,813'],
        ['2. Scramble', 'mix up the bits'],
        ['3. Divide', 'by 4,294,967,296'],
      ],
      at = [14, 122, 228]
    return (t) => {
      box(paper, 0, 0, W, H)
      words(text, 'Start from the hash:', 14, 22)
      words(accent, long(start), 122, 22, { size: 11, bold: true })
      heads.forEach(([name, how], k) => {
        words(text, name, at[k], 52, { bold: true })
        words(text, how, at[k], 65, { size: 9 })
      })
      rows.forEach(([count, v, use], i) => {
        const y = 92 + i * 28
        ;[long(count), long(v * 2 ** 32), v.toFixed(3)].forEach((part, k) => {
          if (t < 1.5 + (i * 3 + k) * 1.2) return
          words(k === 2 ? accent : text, part, at[k], y, { size: k === 2 ? 12 : 10.5, bold: k === 2 })
          if (k) arrow(text, at[k] - 24, y - 4, 18)
          if (k === 2) words(text, use, 268, y)
        })
      })
    }
  },

  /* Each random number as a place between two limits, and the plan of the picture they make. */
  plan(seed, colours) {
    const { shore, host, gap, sun } = compose(seed, W, H, true),
      r = rng(seed, 'karst'),
      { text, accent, paper, near2 } = colours,
      /* What each number decides, and its limits: the ones in `compose`. */
      rows = [
        ['Water, from the top', '62%', '65%'],
        ['Cliff, from the left', '80%', '90%'],
        ['Gap, from the left', '50%', '62%'],
        ['Sun, above the water', '17%', '31%'],
        ['Sun width', '14%', '19%'],
      ].map((row) => [r(), ...row]),
      [X, Y, Z] = [190, 44, 0.37] // the plan: where it is, and its size against the view
    return (t) => {
      const n = t / 1.6
      box(paper, 0, 0, W, H)
      rows.forEach(([v, name, low, high], i) => {
        if (n < i) return
        const y = 22 + i * 31
        words(accent, v.toFixed(3), 14, y, { bold: true })
        words(text, name, 46, y)
        words(text, low, 46, y + 13, { size: 9.5 })
        words(text, high, 142, y + 13, { size: 9.5 })
        box(near2, 70, y + 9, 66, 2)
        box(accent, 70 + 66 * v * ease(i, i + 0.8, n) - 2.5, y + 7.5, 5, 5)
      })
      const plan = (c, x, y, w, h) => box(c, X + x * Z, Y + y * Z, w * Z, h * Z)
      const label = (name, x, y) => {
        box(paper, X + x * Z - 12, Y + y * Z - 7.5, 24, 10)
        words(text, name, X + x * Z, Y + y * Z, { size: 9, align: 'center' })
      }
      plan(colours.sky.at(-1), 0, 0, W, shore)
      plan(colours.tint, 0, shore, W, H - shore)
      if (n > 4) {
        g.fillStyle = colours.sun[0]
        g.beginPath()
        g.arc((X + sun.x * Z) * BIG, (Y + sun.y * Z) * BIG, sun.r * Z * BIG, 0, 7)
        g.fill()
      }
      if (n > 1) plan(near2, W * host - 38, shore - 80, Math.min(76, W - W * host + 38), 80)
      if (n > 2) for (const side of [-1, 1]) plan(near2, W * gap + side * W * 0.12 - 1, shore - 60, 2, 60)
      label('Water', W / 2, (shore + H) / 2 + 6)
      if (n > 1) label('Cliff', Math.min(W - 36, W * host), shore - 30)
      if (n > 2) label('Gap', W * gap, shore - 5)
      words(text, 'The plan they make', X, Y + H * Z + 14)
    }
  },

  /* Random points, joined smoothly; then finer copies added on, until it looks like a ridge. */
  noise(seed, colours) {
    const { n } = noise(`${seed}/karst`),
      { text, accent, paper, near } = colours,
      at = (x, finest) => {
        let v = 0
        for (let o = 0; o < finest; o++) v += n((x / 40) * 2.1 ** o + o * 9, 3.5) / 2.1 ** o
        return v / (finest === 1 ? 1 : 1.8)
      },
      rows = [
        ['Random values, joined with a smooth curve', 1],
        ['Add a finer, weaker copy (the faint line)', 2],
        ['Keep going, and it looks like a ridge', 5],
      ]
    return (t) => {
      const upTo = (i) => clamp((t - i * 3) / 2.5, 0, 1) * 292
      box(paper, 0, 0, W, H)
      rows.forEach(([name, finest], i) => {
        const base = 56 + i * 58,
          points = []
        if (!upTo(i)) return
        words(text, name, 14, base - 38, { bold: true })
        for (let x = 0; x <= upTo(i); x++) points.push([14 + x, base - at(x, finest) * 32])
        if (i === 2) for (const [x, y] of points) box(near, x, y, 1.2, base - y)
        else line(near, points, 1.5)
        if (i === 1) {
          g.globalAlpha = 0.45
          line(
            accent,
            points.map(([x]) => [x, base + 8 - (at(x - 14, 2) * 1.8 - at(x - 14, 1)) * 32]),
          )
          g.globalAlpha = 1
        }
        if (i === 0) for (let x = 0; x <= upTo(0); x += 40) box(accent, 12 + x, base - at(x, 1) * 32 - 2, 4, 4)
      })
    }
  },

  /* One mountain: plain blocks, the same with a broken outline, then as rock. */
  rock(seed, colours) {
    const s = planned(seed, colours),
      { n } = noise(`${seed}/karst`),
      base = H - 10,
      parts = massif(n, rng(seed, 'story'), W / 2, base, 170, 132, 0.8, 1),
      t8 = new Uint8Array(W * H).fill(CLEAR)
    parts.forEach((p, i) => paintRock(t8, W, H, n, p, 1, 1, 1, null, parts.slice(i + 1)))
    const rock = cut(t8, W, H, 0),
      ramp = s.look.ramps[3],
      art = pad(rock.w, rock.h, (px) => rock.t.forEach((v, o) => v !== CLEAR && (px[o] = ramp[v])), BIG),
      ground = (to) => box(colours.sky.at(-1), 0, 0, W, H, to),
      tones = [ramp[4], ramp[8], ramp[11], ramp[14]].map((c) => `rgb(${c & 255} ${(c >> 8) & 255} ${(c >> 16) & 255})`)
    const edged = kept((to) => {
      ground(to)
      parts.forEach((p, i) =>
        p.top.forEach((y, x) => box(tones[i % 4], p.x0 + x, Math.round(y), 1, base - Math.round(y), to)),
      )
    })
    const done = kept((to) => {
      ground(to)
      to.drawImage(art, rock.x * BIG, rock.y * BIG)
    })
    return (t) => {
      const now = t % 14
      ground(g)
      parts.forEach((p, i) => {
        const tall = p.h * ease(i * 0.4, i * 0.4 + 0.5, now)
        box(tones[i % 4], p.x0, base - tall, p.w, tall)
      })
      wipe(edged, (now - 3.5) / 1.8)
      wipe(done, (now - 7.5) / 1.8)
      caption(
        colours,
        now < 3.5 ? '1. Place some blocks' : now < 7.5 ? '2. Break up the edges with noise' : '3. Shade and plant it',
      )
    }
  },

  /* Bushes being planted on one block of bare rock, with one of them enlarged beside it. */
  bushes(seed, colours) {
    const { look } = planned(seed, colours),
      { n } = noise(`${seed}/karst`),
      ramp = look.ramps[3],
      rock = massif(n, rng(seed, 'shade'), 104, H - 10, 230, 138, 0.8, 1)[0],
      spots = [...bushes(n, rock, 1, 1)].filter((b) => b.x >= 0 && b.x < W),
      grown = spots.filter((b) => b.tones),
      bare = new Uint8Array(W * H).fill(CLEAR),
      one = new Uint8Array(W * H).fill(CLEAR),
      ONE = { x: 258, y: 84, size: 26 }, // the enlarged bush
      picture = (t) => pad(W, H, (px) => t.forEach((v, o) => v !== CLEAR && (px[o] = ramp[v])), BIG)
    paintRock(bare, W, H, n, rock, 1, 1, 1, { x: 0, r: Infinity })
    const whole = bare.slice()
    paintRock(whole, W, H, n, rock, 1, 1)
    crown(one, W, H, n, ONE.x, ONE.y, ONE.size, 1, grown.find((b) => b.tones.at(-1) === 12)?.tones ?? grown[0].tones, H)
    const [rockArt, wholeArt, oneArt] = [bare, whole, one].map(picture)
    let planted = 0,
      growing = bare.slice(),
      art = rockArt
    /* Have just the first `many` bushes on the rock. */
    const plant = (many) => {
      if (many === planted) return
      if (many < planted) [planted, growing] = [0, bare.slice()]
      for (; planted < many; planted++) {
        const b = grown[planted]
        crown(growing, W, H, n, b.x, b.y, b.size, 1, b.tones, rock.base)
      }
      art = picture(growing)
    }
    return (t) => {
      const now = t % 15
      box(colours.sky.at(-1), 0, 0, W, H)
      plant(Math.round(grown.length * clamp((now - 6.5) / 5, 0, 1)))
      g.drawImage(now > 11.6 ? wholeArt : art, 0, 0)
      if (now < 6.5) {
        const shown = spots.length * clamp(now / 2, 0, 1)
        spots.forEach((b, i) => {
          if (i > shown) return
          g.globalAlpha = b.tones ? 1 : 1 - ease(3, 4, now) // the rest fade out
          box(b.tones && now > 3 ? colours.sun[0] : colours.paper, b.x - 0.5, b.y - 0.5, 1.5, 1.5)
        })
        g.globalAlpha = 1
      }
      g.globalAlpha = ease(6.5, 7.3, now)
      g.drawImage(oneArt, 0, 0)
      words(colours.text, 'One bush', ONE.x, 136, { bold: true, align: 'center' })
      g.globalAlpha = 1
      caption(colours, now < 3 ? '1. Try spots in rows' : now < 6.5 ? '2. Keep the tops and some patches' : '3. Paint them from the top down')
    }
  },

  /* A waterfall: how far water could drop in each column of a cliff, then the best of them poured, then flowing. */
  falls(seed, colours) {
    const { look } = planned(seed, colours),
      { n } = noise(`${seed}/karst`),
      ramp = look.ramps[3],
      base = H - 10
    let parts, best
    for (let go = 0; go < 20 && !best; go++) {
      parts = massif(n, rng(seed, `fall${go}`), W / 2, base, 190, 136, 0.8, 1)
      best = spring(seed, parts, 1, -1, 1)
    }
    const [dry, wet] = [false, true].map((poured) => {
      const t = new Uint8Array(W * H).fill(CLEAR)
      parts.forEach((p, i) => {
        paintRock(t, W, H, n, p, -1, 1, 0.8, null, parts.slice(i + 1))
        if (poured && best?.part === i) pour(t, W, n, p, best.i, 1)
      })
      return t
    })
    const [dryArt, wetArt] = [dry, wet].map((t) => pad(W, H, (px) => t.forEach((v, o) => v !== CLEAR && (px[o] = ramp[v])), BIG)),
      water = flow({ t: wet, w: W, fine: 1 }, look.falls[3], 1, (w, h, paint) => pad(w, h, paint, BIG)),
      tried = drops(parts, -1).filter((d, at) => at % 4 === 0 && d.drop > 8),
      mark = (d, c, wide) => {
        const { x0, top } = parts[d.part]
        box(c, x0 + d.i, top[d.i], wide, d.drop)
      }
    return (t) => {
      const now = t % 16,
        row = Math.round(H * clamp((now - 5.5) / 2.5, 0, 1)) // how far down the water has got
      box(colours.sky.at(-1), 0, 0, W, H)
      g.drawImage(dryArt, 0, 0)
      if (row) g.drawImage(wetArt, 0, 0, W * BIG, row * BIG, 0, 0, W * BIG, row * BIG)
      if (row === H && water) g.drawImage(falling(water, t), water.x * BIG, water.y * BIG)
      if (now < 5.5) {
        tried.slice(0, Math.ceil((tried.length * now) / 2.5)).forEach((d) => mark(d, colours.paper, 0.75))
        if (best && now > 3) mark(best, colours.sun[0], 2)
      }
      caption(colours, now < 3 ? '1. Measure the drops' : now < 5.5 ? '2. Pick the best one' : now < 8 ? '3. Run the water down' : '4. Loop eight pictures')
    }
  },

  /* The climbers: a line picked up a cliff, the climb, then the points their rope is made of. */
  climbers(seed, colours) {
    const { look } = planned(seed, colours),
      { n } = noise(`${seed}/karst`),
      ramp = look.ramps[3],
      base = H - 4
    let cliff, way
    for (let go = 0; go < 20 && !(way?.tall > 85); go++) {
      const parts = massif(n, rng(seed, `climb${go}`), W * 0.56, base, 200, 158, 0.8, 1),
        t = new Uint8Array(W * H).fill(CLEAR)
      parts.forEach((p, i) => paintRock(t, W, H, n, p, -1, 1, 0.7, null, parts.slice(i + 1)))
      const piece = { x: 0, y: 0, w: W, h: H, fine: 1, t },
        found = route({ seed, W, H: 300, sail: 0, bases: [0, 0, 0, H + 8], layers: [[], [], [], [piece], []] }, true) // as if in a full view
      if (cliff && !(found?.tall > (way?.tall ?? 0))) continue
      cliff = t
      way = found
    }
    const art = pad(W, H, (px) => cliff.forEach((v, o) => v !== CLEAR && (px[o] = ramp[v])), BIG),
      robots = suit(ramp, (w, h, paint) => pad(w, h, paint, BIG)),
      tools = {
        slide: (c, x, y) => g.drawImage(c, Math.round(x * BIG), Math.round(y * BIG)),
        block: (x, y, tall, hue) => box(css(ramp[HUES[hue]]), Math.round(x), Math.round(y), 1, tall),
      }
    return (t) => {
      const intro = t < 3 || !way,
        bare = !intro && (t - 3) % 16 >= 8 // show what the rope is made of
      box(colours.sky.at(-1), 0, 0, W, H)
      g.save()
      if (bare) {
        g.imageSmoothingEnabled = false
        g.translate((W / 2) * BIG, (H / 2) * BIG) // closer, with the belayer near the bottom
        g.scale(2, 2)
        g.translate(-way.i * BIG, (34 - way.foot) * BIG)
      }
      g.drawImage(art, 0, 0)
      if (way && intro) {
        const tall = way.tall * clamp(t / 1.5, 0, 1)
        box(colours.sun[0], way.i, way.foot - tall, 2, tall)
      }
      if (!intro) climb(way, robots, t, 0, 1, tools)
      if (bare)
        for (const { x, y } of [...way.rope.chains.values()].flat()) box(colours.sun[0], way.i + x, way.foot - y, 1, 1)
      g.restore()
      caption(colours, intro ? '1. Find a line of bare rock' : bare ? '3. The rope is a chain of points' : '2. Climb, clip and repeat')
    }
  },

  /* How a rock face is shaded: the same block four times, each with one more pass. The sums are those in `paintRock`, cut down. */
  shade(seed, colours) {
    const { look } = planned(seed, colours),
      { n } = noise(`${seed}/karst`),
      ramp = look.ramps[3],
      base = 142,
      rock = massif(n, rng(seed, 'shade'), 42, base, 140, 108, 0.8, 1)[0],
      { x0, w, h, top, id } = rock
    /* How dark the rock is at a point after so many passes, from 0 to 15. */
    const tone = (passes, i, y) => {
      const u = (i / w) * 2 - 1, // -1 at the left edge, 1 at the right
        d = (y - top[i]) / h,
        wobble = passes > 2 ? (n(i * 0.08 + id, y * 0.04, 6) - 0.5) * 0.7 : 0,
        shade = ease(0.28, -0.42, u + wobble)
      let dark = 0.13 + shade * 0.48
      if (passes > 1)
        dark +=
          (0.42 * Math.exp(-d / 0.09) + 0.3 * ease(0.8, 1, d) + 0.22 * ease(0.72, 1, Math.abs(u))) * (0.35 + shade)
      if (passes > 2) dark += (n(i * 0.35 + id, y * 0.1, 14) - 0.5) * 0.4 + (n(i * 0.9 + id, y * 0.3, 15) - 0.5) * 0.3
      return Math.round(clamp(dark, 0, 1) * 15)
    }
    const whole = new Uint8Array(W * H).fill(CLEAR)
    paintRock(whole, W, H, n, rock, 1, 1)
    const art = pad(
      W,
      H,
      (px) => {
        for (let panel = 0; panel < 4; panel++)
          for (let y = 0; y < H; y++)
            for (let x = 0; x < 76; x++) {
              const i = x - x0,
                on = i >= 0 && i < top.length && y >= top[i] && y <= base,
                v = panel === 3 ? whole[y * W + x] : on ? tone(panel + 1, i, y) : CLEAR
              if (v !== CLEAR) px[y * W + x + panel * 78] = ramp[v]
            }
      },
      BIG,
    )
    return () => {
      box(colours.sky.at(-1), 0, 0, W, H)
      box(colours.paper, 0, base + 1, W, H - base)
      g.drawImage(art, 0, 0)
      g.fillStyle = colours.sun[0]
      g.beginPath()
      g.arc(74 * BIG, 18 * BIG, 7 * BIG, 0, 7)
      g.fill()
      ;['1. Sun side', '2. Edges', '3. Noise', '4. Cracks'].forEach((name, i) =>
        words(colours.text, name, 42 + i * 78, 163, { bold: true, align: 'center' }),
      )
    }
  },

  /* One pine, replayed stroke by stroke in the order the painter really draws it. */
  tree(seed, colours) {
    const ramp = planned(seed, colours).look.ramps[4],
      strokes = [],
      pen = (from) => (v) => css(ramp[from + Math.round(v * 15)]),
      art = new OffscreenCanvas(W * BIG, H * BIG),
      a = art.getContext('2d')
    /* A brush that writes down what it is asked to do. */
    const recorder = new Proxy(
      {},
      {
        get:
          (_, name) =>
          (...args) =>
            void strokes.push(() => a[name](...args)),
        set: (_, name, value) => strokes.push(() => (a[name] = value)) > 0,
      },
    )
    storyPine(recorder, seed, { leaf: pen(LEAF), bark: pen(BARK) })
    let done = 0
    return (t) => {
      const upTo = strokes.length * clamp((t - 0.5) / 10.5, 0, 1)
      while (done < upTo) strokes[done++]()
      box(colours.sky.at(-1), 0, 0, W, H)
      g.drawImage(art, 0, 0)
      caption(colours, 'Every stroke, in the order it’s drawn')
    }
  },

  /* A corner of that pine as it is drawn, in colours that stand for bark and needles, and the pixels it becomes. */
  pixels(seed, colours) {
    const ramp = planned(seed, colours).look.ramps[4],
      big = new OffscreenCanvas(W * BIG, H * BIG),
      bg = big.getContext('2d'),
      N = 12, // pixels across the corner shown
      SIDE = 132
    const p = storyPine(
      bg,
      seed,
      { leaf: (v) => `rgb(${v * 255},0,110)`, bark: (v) => `rgb(${v * 255},255,110)` },
      true,
    )
    /* The corner with the most even mix of bark, needles and sky, and light enough to see. */
    let best = [-1, 0, 0]
    for (let y = 0; y + N < p.h; y += 2)
      for (let x = 0; x + N < p.w; x += 2) {
        const count = [0, 0, 0]
        let light = 0
        for (let o = 0; o < N * N; o++) {
          const v = p.t[(y + ((o / N) | 0)) * p.w + x + (o % N)]
          count[!v ? 0 : v >= BARK ? 1 : 2]++
          if (v) light += v % 16
        }
        const even = Math.min(count[0] * 1.5, count[1], count[2], 36) * light
        if (even > best[0]) best = [even, x, y]
      }
    const [, x, y] = best,
      small = pad(N, N, (px) =>
        px.forEach((_, o) => {
          const v = p.t[(y + ((o / N) | 0)) * p.w + x + (o % N)]
          if (v) px[o] = ramp[v]
        }),
      )
    return () => {
      box(colours.paper, 0, 0, W, H)
      g.imageSmoothingEnabled = false
      const at = [14, 174]
      for (const X of at) box(colours.sky.at(-1), X, 26, SIDE, SIDE)
      g.drawImage(
        big,
        (p.x + x) * BIG,
        (p.y + y) * BIG,
        N * BIG,
        N * BIG,
        at[0] * BIG,
        26 * BIG,
        SIDE * BIG,
        SIDE * BIG,
      )
      g.drawImage(small, at[1] * BIG, 26 * BIG, SIDE * BIG, SIDE * BIG)
      for (let i = 1; i < N; i++) {
        box('rgb(0 0 0 / 0.35)', at[0] + (i * SIDE) / N, 26, 0.5, SIDE)
        box('rgb(0 0 0 / 0.35)', at[0], 26 + (i * SIDE) / N, SIDE, 0.5)
      }
      arrow(colours.text, 151, 92, 18)
      words(colours.text, '4 times too big', at[0], 18, { bold: true })
      words(colours.text, 'One pixel per square', at[1], 18, { bold: true })
      words(colours.text, 'Green: bark, purple: needles', at[0], 172, { size: 9.5 })
      words(colours.text, 'Whichever fills more wins', at[1], 172, { size: 9.5 })
    }
  },

  /* The same pine on pixels, standing on a slab of rock, so its roots grow over it: the foot, close up. */
  roots(seed, colours) {
    const ramp = planned(seed, colours).look.ramps[4],
      { n } = noise(`${seed}/roots`),
      kind = HABIT_NAMES[(rng(seed, 'story')() * HABIT_NAMES.length) | 0],
      [x, y, tall, R] = [W / 2, H - 10, 118, 240], // as in `storyPine`; R rows of rock, so the roots have room below the picture
      ground = (X) => y + ((X - x) / 50) ** 2 * 6 + (X - x) * 0.04, // a gently domed slab, falling away from the sun on the left
      slab = new Uint8Array(W * R).fill(CLEAR)
    for (let Y = 0; Y < R; Y++)
      for (let X = 0; X < W; X++) {
        const d = Y - ground(X)
        if (d >= 0)
          slab[Y * W + X] = Math.round(
            clamp(0.3 + (X - x) * 0.003 + d * 0.01 - (d < 2 ? 0.12 : 0) + (n(X * 0.12, Y * 0.12) - 0.5) * 0.4 + (n(X * 0.4, Y * 0.06, 2) - 0.5) * 0.3, 0, 1) * 15,
          )
      }
    /* What the slab is like at (X, Y), in the shape `feel` in land.js gives it to the roots: see there. */
    const feel = (X, Y) => {
      const at = (a, b) => {
          const v = slab[clamp(Math.round(b), 0, R - 1) * W + clamp(Math.round(a), 0, W - 1)]
          return v < TONES ? v / 15 : -1
        },
        mean = (points) => {
          const v = points.map(([i, j]) => at(X + i, Y + j)).filter((v) => v >= 0)
          return v.length ? v.reduce((a, b) => a + b, 0) / v.length : -1
        },
        dark = at(X, Y),
        around = mean([[-3, 0], [3, 0], [-6, 1], [6, 1], [0, 3]].map(([i, j]) => [i * U, j * U])),
        line = (i) => mean([-2, 0, 2, 4, 6].map((j) => [i, j * U])),
        [mid, left, right] = [line(0), line(-4 * U), line(4 * U)],
        low = mean([-2, -1, 0, 1, 2].flatMap((j) => [-2, -1, 0, 1, 2].map((i) => [i, j])))
      return {
        dark,
        around: around < 0 ? dark : around,
        crack: dark >= 0 && around >= 0 ? dark - around : 0,
        streak: mid < 0 ? 0 : mid - ((left < 0 ? mid : left) + (right < 0 ? mid : right)) / 2,
        low: low < 0 ? dark : low,
        fade: 0,
      }
    }
    const p = pixelled(rng(`${seed}/pine`, 'story'), x, y, tall, -1, kind, ground, false, 1, undefined, feel),
      t = slab.slice(),
      put = (X, Y, f) => X >= 0 && X < W && Y >= 0 && Y < R && f(Y * W + X)
    p.t.forEach((v, o) => v && put(p.x + (o % p.w), p.y + ((o / p.w) | 0), (q) => (t[q] = v)))
    for (const foot of p.feet) {
      for (const [X, Y, v] of foot.paint) put(X, Y, (q) => (t[q] = v))
      for (const [X, Y, d] of foot.shade) put(X, Y, (q) => t[q] < TONES && (t[q] = Math.min(15, t[q] + d))) // its shadow on the rock
    }
    const [cw, ch] = [80, 45], // the close-up, a quarter of the picture each way
      [cx, cy] = [Math.round(x - cw / 2), Math.round(y - ch * 0.45)],
      close = pad(cw, ch, (px) =>
        px.forEach((_, o) => {
          const v = t[(cy + ((o / cw) | 0)) * W + cx + (o % cw)]
          if (v !== CLEAR) px[o] = ramp[v]
        }),
      )
    return () => {
      box(colours.sky.at(-1), 0, 0, W, H)
      g.imageSmoothingEnabled = false
      g.drawImage(close, 0, 0, W * BIG, H * BIG)
      caption(colours, 'The foot of the pine, 4 times bigger')
    }
  },

  /* The view as materials, then in every theme's colours one after another. */
  async colour(seed, colours, themes) {
    const s = await coloured(seed, colours),
      kinds = { Rock: [205, 205, 212], Leaf: [95, 160, 90], Bark: [150, 105, 70], Sail: [190, 80, 60] },
      tone = (v, [r, gr, b]) => ((255 << 24) | ((b * v) << 16) | ((gr * v) << 8) | (r * v)) >>> 0,
      plain = (v) =>
        v >= SAIL && v < SCRUB
          ? tone(1, kinds.Sail)
          : v >= BARK && v < SAIL
            ? tone(0.6 + (v - BARK) / 40, kinds.Bark)
            : v >= LEAF && v !== FALL
              ? tone(0.6 + ((v - LEAF) % 16) / 40, kinds.Leaf)
              : tone(1 - (v % 16) / 26, kinds.Rock)
    const raw = kept((to) => {
      box('#f4f4f4', 0, 0, W, H, to)
      for (const p of [...s.pieces, s.boat])
        to.drawImage(
          pad(p.w, p.h, (px) => p.t.forEach((v, o) => v !== CLEAR && (px[o] = plain(v))), BIG / p.fine),
          p.x * BIG,
          p.y * BIG,
        )
    })
    const all = [
      ['What is stored', raw],
      [`Theme: ${colours.name}`, kept((to) => view(s, to))],
    ]
    for (const c of themes) {
      const other = await coloured(seed, c)
      all.push([`Theme: ${c.name}`, kept((to) => view(other, to))])
    }
    return (t) => {
      const at = t / 3.5,
        i = at | 0,
        now = all[i % all.length],
        next = all[(i + 1) % all.length],
        over = ((at % 1) - 0.7) * 3.4
      g.drawImage(now[1], 0, 0)
      wipe(next[1], over)
      const named = over > 0.5 ? next : now
      caption(colours, named[0])
      if (named === all[0])
        Object.entries(kinds).forEach(([name, c], i) => {
          box(`rgb(${c})`, 14 + i * 42, 32, 8, 8)
          words('#222', name, 25 + i * 42, 39.5, { size: 9.5 })
        })
    }
  },

  /* The picture soaking in: a time for every pixel, shown as a map and then used. */
  async ink(seed, colours) {
    const s = await coloured(seed, colours),
      { n } = noise(`${seed}/brush`),
      when = new Float32Array(W * H)
    for (let y = 0, o = 0; y < H; y++)
      for (let x = 0; x < W; x++, o++)
        when[o] =
          y >= s.shore
            ? 0.5 + ((y - s.shore) / (H - s.shore)) * 0.7 + n(x * 0.03, y * 0.5) * 0.5
            : Math.hypot(x - s.sun.x, y - s.sun.y) <= s.sun.r
              ? 0.1
              : 1.1 + (Math.hypot(x - s.sun.x, y - s.sun.y) / W) * 1.6
    for (const p of [...s.pieces, { ...s.boat, k: 5 }])
      for (let o = 0; o < p.t.length; o++) {
        const x = p.x + (((o % p.w) / p.fine) | 0),
          y = p.y + ((o / p.w / p.fine) | 0)
        if (p.t[o] !== CLEAR && x >= 0 && x < W && y < s.bases[p.k])
          when[y * W + x] = 2.1 + p.k * 0.45 + ((s.shore - y) / H) * 0.9
      }
    for (let y = 0, o = 0; y < H; y++)
      for (let x = 0; x < W; x++, o++) when[o] += (n(x * 0.06, y * 0.06, 5) - 0.5) * 0.7
    const art = kept((to) => view(s, to)),
      part = new OffscreenCanvas(W * BIG, H * BIG),
      pg = part.getContext('2d'),
      mask = new OffscreenCanvas(W, H),
      image = new ImageData(W, H),
      px = new Uint32Array(image.data.buffer)
    pg.imageSmoothingEnabled = false
    return (t) => {
      const now = (t % 13) * 0.6 - 0.2
      for (let o = 0; o < px.length; o++)
        px[o] = now > when[o] ? (Math.round(90 + 165 * clamp((now - when[o] - 0.3) / 0.5, 0, 1)) << 24) >>> 0 : 0
      mask.getContext('2d').putImageData(image, 0, 0)
      pg.globalCompositeOperation = 'copy'
      pg.drawImage(art, 0, 0)
      pg.globalCompositeOperation = 'destination-in'
      pg.drawImage(mask, 0, 0, part.width, part.height)
      box(colours.paper, 0, 0, W, H)
      g.drawImage(part, 0, 0)
    }
  },

  /* The layers go on from far to near, then slide past each other, with a bar for how fast each one goes. */
  async layers(seed, colours) {
    const s = await coloured(seed, colours)
    return (t) => {
      const parts = 1 + Math.min(5, (t / 0.8) | 0)
      view(s, g, parts, t > 5 ? 11 - 11 * Math.cos((t - 5) * 0.6) : 0, t)
      box(colours.paper, 8, 8, 132, 84)
      words(colours.text, 'Speed of each layer', 14, 20, { bold: true })
      SPEED.slice(0, parts).forEach((v, k) => {
        words(colours.text, ['Far hills', 'Hills', 'Near hills', 'Cliffs', 'Front rocks'][k], 14, 32 + k * 12.5, {
          size: 9,
        })
        box(colours.accent, 74, 27.5 + k * 12.5, (v / SPEED.at(-1)) * 60, 5)
      })
    }
  },

  /* The water, one part at a time: the land upside down, then waves, then the light on it. */
  async water(seed, colours) {
    const s = Object.assign(await coloured(seed, colours), {
        gust: noise(`${seed}/gust`),
        sparks: [0, 1].map(() => new ImageData(W, H - planned(seed, colours).shore)),
        pads: {},
        sail: 0,
        t: 0,
      }),
      flat = kept((to) => view(s, to, 6, 0, null))
    let wet = -1
    return (t) => {
      const now = t % 20
      if (now < 5) g.drawImage(flat, 0, 0)
      else view(s, g, 6, 0, t)
      if (now >= 10) {
        s.t = t
        if (Math.abs(t - wet) > 0.06) {
          wet = t
          sparkle(s)
        }
        g.imageSmoothingEnabled = false
        for (const c of s.pads.sparks) g.drawImage(c, 0, s.shore * BIG, W * BIG, (H - s.shore) * BIG)
      }
      caption(
        colours,
        now < 5 ? '1. The land, upside down' : now < 10 ? '2. Waves push each row' : '3. The sun’s path and glints',
      )
    }
  },

  /* The rules of flocking, then the flock itself, with one bird and the seven it watches picked out. */
  async birds(seed, colours) {
    const s = await coloured(seed, colours),
      back = kept((to) => view(s, to, 4)),
      { u, from } = spread(W, H),
      v = H / 200,
      { sun } = s,
      flock = makeFlock(seed, 110, { x: sun.x / u + from, y: sun.y / v, r: sun.r / u })
    const explain = rules(colours)
    let last = 0
    return (t) => {
      if (!still && t % 28 < 11) return explain(t % 28)
      if (!still) flock.step(Math.min(0.1, t - last) * 0.6)
      last = t
      const at = flock.birds.map((b) => {
          const p = flock.seen(b, s.shore / v, b.z)
          return [(p.x - from) * u, p.y * v]
        }),
        one = flock.birds[(((t / 5) | 0) * 37) % flock.birds.length],
        near = flock.birds
          .map((b) => [Math.hypot(b.x - one.x, b.y - one.y, b.z - one.z), b.id])
          .sort((a, b) => a[0] - b[0])
          .slice(1, 8)
          .map(([, id]) => id)
      g.drawImage(back, 0, 0)
      for (const id of near) line(colours.accent, [at[one.id], at[id]], 0.8)
      at.forEach(([x, y], id) => {
        const key = id === one.id || near.includes(id),
          n = id === one.id ? 5 : key ? 3.5 : 2.5
        box(key ? colours.accent : colours.ink, x - n / 2, y - n / 2, n, n)
      })
      caption(colours, 'One bird and the seven it follows')
    }
  },

  /* A bird in each band of depth, crossing the picture with the land painted over it in turn. */
  async depth(seed, colours) {
    const s = await coloured(seed, colours),
      /* Each band's name, a depth in it, the ranges it is behind, and how high it flies. */
      bands = [
        ['Far', 100, 1, 24],
        ['Middle', 55, 3, 44],
        ['Near', 5, 4, 64],
      ].map(([name, z, k, up]) => ({ name, size: sizeAt(z) * 13, k, y: s.shore - up }))
    return (t) => {
      const at = (i) => W + 12 - ((t * 17 + i * 120) % (W + 40))
      view(s, g, 6, 0, t)
      bands.forEach(({ size, k, y }, i) => {
        flier(colours.ink, at(i), y + Math.sin(t * 1.3 + i) * 3, size, t * 9 + i)
        for (const p of s.pieces) if (p.k >= k) stand(s, p, p.k)
        stand(s, s.boat, 5)
      })
      bands.forEach(({ name, size, y }, i) => {
        const x = at(i),
          top = y - size - 17
        box(colours.paper, x - 19, top, 38, 13)
        words(colours.text, name, x, top + 10, { bold: true, align: 'center' })
      }) // the names stay on top, to show where a hidden bird is
    }
  },

  /* Where birds can sit, found by the painter's own `perches`, and a few of them coming to land. */
  async perch(seed, colours) {
    const s = await coloured(seed, colours),
      layers = SPEED.map((_, k) => s.pieces.filter((p) => p.k === k)),
      found = { ...s, layers, sail: 0, quiet: new Uint8Array(W * H) },
      spots = [2, 3, 4].flatMap((k) => perches(found, k)).sort((a, b) => a.x - b.x),
      close = spots.filter((p) => p.k > 2),
      r = rng(seed, 'story'),
      birds = Array.from({ length: Math.min(12, close.length) }, (_, i) => ({
        ...close[Math.floor(((i + r() * 0.8) / 12) * close.length)],
        from: [W * 0.42 + r() * 60, 22 + r() * 34],
        down: 5 + r() * 4,
        up: 14.5 + r() * 1.2,
      })),
      back = kept((to) => view(s, to))
    return (t) => {
      const now = t % 19
      g.drawImage(back, 0, 0)
      for (const p of spots) if (p.x < (now / 3.5) * W) box(colours.accent, p.x - 1, p.y - 2, 2.5, 2.5)
      for (const [i, b] of birds.entries()) {
        const sat = ease(b.down, b.down + 2.2, now) * (1 - ease(b.up, b.up + 2, now)),
          [x, y] = [b.from[0] + Math.sin(t * 0.8 + i) * 9, b.from[1] + Math.cos(t * 1.1 + i * 2) * 5]
        if (sat === 1) {
          box(colours.ink, b.x - 1.5, b.y - 5, 3, 5)
          box(colours.ink, b.x - 3, b.y - 6, 3, 2.5)
        } else flier(colours.ink, x + (b.x - x) * sat, y + (b.y - 3 - y) * sat, 5, t * 11 + i)
      }
      caption(colours, now < 5 ? '1. Find the treetops' : now < 14.5 ? '2. Land one by one' : '3. Leave together')
    }
  },
}

/* Keep the step on show moving. */
function tick() {
  requestAnimationFrame(tick)
  draw?.((performance.now() - began) / 1000)
}

onmessage = async ({ data }) => {
  if (data.canvas) {
    data.canvas.width = W * BIG
    data.canvas.height = H * BIG
    g = data.canvas.getContext('2d')
    still = data.still
    if (!still) requestAnimationFrame(tick)
    return
  }
  const mine = ++asked
  askLand(data.seed)
  const next = await STEPS[data.step]?.(data.seed, data.colours, data.themes)
  if (mine !== asked) return
  draw = next
  began = performance.now()
  if (still) draw?.(11.7) // far enough in for every step to be finished
  postMessage(data.step)
}
