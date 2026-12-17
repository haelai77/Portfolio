/* Background painter. Everything is painted in big square pixels, `big` screen pixels wide. Land is painted once, in pieces;
   each frame slides the pieces past the boat, each range at its own speed and by fractions of a pixel, so it glides. Its
   reflection is the same piece upside down, moved with it and bent by the swell. Sparkle on the water changes about 16 times
   a second. The makers paint the land, while this is already showing the sky and the water. */

import { birds, spread } from './birds.js'
import { brushed, inkOn, leftover, repaint } from './brush.js'
import { colour, colourAll, css, dye } from './colour.js'
import { makeFlock } from './flock.js'
import { JOBS, clouds, compose } from './land.js'
import { GAPS, SPEED, clamp, ease } from './materials.js'
import { page } from './page.js'
import { bayer, noise, rng } from './random.js'
import { play, tackle } from './tackle.js'
import { boatNow, bob, lap, reflect, ripples, sparkle, wake } from './water.js'

let makers = [] // a line to each of the workers that paint land, one for each job in JOBS
let scene = null // the picture on show
let coming = null // the next one, shown once its land is finished
let view = null // the size and colours last asked for
let tune = { birds: 1, flight: 1, sail: 1 } // how many swifts, how fast they fly and how fast the boat sails, against the usual
let past = null // the picture just replaced, while the new one is painted over it
let last = 0,
  wet = 0 // when the last frame was drawn, and the last sparkle
let odd = false,
  still = false,
  awake = true

/* Begin the picture for a seed at W x H pixels: everything but the land, which `addLand` adds once the makers have it. */
function build(seed, W, H, calm) {
  const wide = W,
    long = 1024,
    tall = Math.round(H * 0.13)
  const { shore, sun } = compose(seed, W, H, calm),
    cloud = clouds(seed, W, H, sun, shore, H / 300, calm)
  /* How far land dissolves into the sky behind the words, and how the picture thins out into the page: at the foot and, on
     a wide screen, down the right side, curving round the corner between them. */
  const quiet = new Uint8Array(W * H),
    fade = new Uint8Array(W * H),
    open = Math.min(W * 0.47, sun.x - sun.r * 1.2), // the sky behind the words ends before the sun, or it would shine through the cliffs
    soak = noise(`${seed}/edge`).n // the paper takes the paint unevenly
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const b = bayer(x, y)
      if (calm) {
        const wisp = (soak(x * 0.02, y * 0.035, 1) - 0.5) * 0.5,
          across = clamp((open - x) / (W * 0.13) + wisp * ease(0, W * 0.05, open - x), 0, 1),
          up = clamp((0.54 - y / H) / 0.24 + wisp, 0, 1)
        quiet[y * W + x] = clamp(Math.round(across * up ** 0.8 * 16 + b), 0, 16)
      }
      const side = calm ? Math.max(0, x / W - 0.91) / 0.09 : 0,
        foot = Math.max(0, y / H - 0.78) / 0.22,
        near = Math.min(1, Math.hypot(side, foot))
      if (near) {
        const t = near + (soak(x * 0.025, y * 0.025, 0) - 0.5) * near * (1 - near) * 2
        fade[y * W + x] = clamp(Math.round(t ** 1.6 * 16 + b), 0, 16)
      }
    }
  const next = GAPS.map((_, k) => ({ i: 0, x: W * [1.02, 1.08, 1.12, 1.35, 1.75][k], waiting: false }))
  return {
    seed,
    W,
    H,
    wide,
    shore,
    sun,
    cloud,
    layers: SPEED.map(() => []),
    boats: [],
    bases: [],
    mists: [],
    tops: [],
    ready: false,
    quiet,
    fade,
    next,
    sail: 0,
    dt: 0,
    rest: 12,
    parts: [],
    heard: 0,
    calm,
    long,
    tall,
    flock: null,
    mist: null,
    gust: noise(`${seed}/gust`),
    sparks: [0, 1].map(() => new ImageData(W, H - shore)),
    air: [0, 1, 2, 3].map(() => new ImageData(W, Math.ceil(H * 0.62))),
    pads: {},
    t: 0,
  }
}

/* Give a picture its flock. */
function hatch(s) {
  const { seed, W, H, sun, calm } = s,
    { u, from } = spread(W, H),
    v = H / 200
  s.flock = makeFlock(seed, Math.round((calm ? 130 : 70) * tune.birds), {
    x: sun.x / u + from,
    y: sun.y / v,
    r: sun.r / u,
  })
}

/* Make what the sky and water can do without: the flock, and the loose mist that drifts by. */
function liven(s) {
  const { seed, long, tall } = s,
    fog = noise(`${seed}/mist`),
    mist = (s.mist = new Float32Array(long * tall))
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < long; x++) {
      const u = x / long,
        f = (o) => fog.fbm((x + o) * 0.012, y * 0.07, 0, 3)
      mist[y * long + x] = (f(0) * (1 - u) + f(-long) * u - 0.46) * 4 * Math.sin(((y + 0.5) / tall) * Math.PI)
    }
  hatch(s)
}

/* Add one worker's land to a picture. It is ready once all of them have answered. */
function addLand(s, { pieces, bases, boats, mists }) {
  s.parts.push(...pieces)
  s.bases = bases
  if (boats) Object.assign(s, { boats, mists, tops: mists.map((m) => m && Math.floor(m.findIndex((v) => v) / s.W)) }) // tops: the first row each bank of mist reaches
  if (++s.heard < JOBS.length) return
  s.parts.sort((a, b) => b.x - a.x).forEach((p) => s.layers[p.k].push(p))
  s.ready = true
}

/* Ask for land well before it comes into view, and forget what has gone. */
function explore(s) {
  s.next.forEach((n, k) => {
    const gone = s.sail * SPEED[k]
    if (n.waiting || n.x - gone > s.W * 1.6) return
    s.layers[k] = s.layers[k].filter((p) => p.x + p.w > gone - 40)
    n.waiting = true
    makers[k % makers.length].postMessage({ seed: s.seed, k, i: n.i, W: s.W, H: s.H, shore: s.shore })
  })
}

/* Take in land from a maker: part of the opening view, or a piece further on. */
const receive = ({ data: { seed, k, i, W, H, piece, land } }) => {
  const fits = (s) => s && s.seed === seed && s.W === W && s.H === H
  if (land) {
    const s = [coming, scene].find((s) => fits(s) && !s.ready)
    if (s) {
      addLand(s, land)
      if (s.ready) {
        if (!s.flock) liven(s)
        show(s)
      }
    }
    return
  }
  const s = scene
  if (!fits(s) || !s.ready) return
  const n = s.next[k],
    at = Math.round(n.x),
    [lo, hi] = GAPS[k]
  piece.x += at
  for (const v of piece.veils) v.x += at
  colour(s, piece, k)
  s.layers[k].push(piece)
  n.i++
  n.x += W * (lo + rng(`${seed}/gap${k}`, i)() * (hi - lo))
  n.waiting = false
}

/* The bright stars flare a little, each in its own time. */
function twinkle({ look, big, t }) {
  page.g.fillStyle = css(look.star)
  look.stars.forEach(([x, y], i) => {
    page.g.globalAlpha = 0.3 + 0.25 * Math.sin(t * (0.9 + (i % 5) * 0.23) + i * 2.1)
    page.g.fillRect((x - 1) * big, y * big, big * 3, big)
    page.g.fillRect(x * big, (y - 1) * big, big, big * 3)
  })
  page.g.globalAlpha = 1
}

/* Draw one frame from back to front. Land lies between whole pixels, so its edges are smoothed by at most one screen pixel. */
function frame() {
  const s = scene,
    { big, shore, pads } = s,
    flat = (c, y) => {
      page.g.imageSmoothingEnabled = false
      page.g.drawImage(c, 0, y * big, c.width * big, c.height * big)
    },
    slide = (c, x, y) => {
      page.g.imageSmoothingEnabled = true
      if (x * big < page.out.width && x * big + c.width > 0) page.g.drawImage(c, x * big, y * big)
    }
  birds(s)
  if (s.ink !== undefined) {
    page.g.fillStyle = s.look.page
    page.g.fillRect(0, 0, page.out.width, page.out.height)
  }
  brushed(s, 'sky', () => {
    flat(pads.sky, 0)
    twinkle(s)
  })
  brushed(s, 'water', () => {
    reflect(s)
    flat(pads.sparks[1], shore)
  })
  s.layers.forEach((list, k) => {
    const gone = s.sail * SPEED[k]
    brushed(s, k, () => {
      for (const p of list) {
        for (const v of p.veils) slide(v.art, v.x - gone, v.y)
        slide(p.art, p.x - gone, p.y)
      }
      if (pads.mists[k]) flat(pads.mists[k], s.tops[k])
      if (k > 2) for (const p of list) lap(s, p, k)
      if (k === 1) {
        const x = -((s.t * 2) % s.long),
          y = shore - Math.round(s.tall * 0.9)
        slide(pads.drift, x, y)
        slide(pads.drift, x + s.long, y)
      }
    })
    const flight = [0, 2, 3, 4].indexOf(k)
    if (flight >= 0) flat(pads.air[flight], 0)
    for (const { spot } of s.sitters) {
      if (spot.k !== k) continue
      const art = pads.sitting[k][spot.way > 0 ? 1 : 0],
        n = art.width / big
      slide(art, spot.x - (n >> 1) - gone, spot.y - n + 1)
    } // they ride on the tree, so they move exactly as it does
  })
  brushed(s, 'sky', () => flat(pads.hush, 0)) // behind the words the land melts into the sky
  brushed(s, 'boat', () => {
    page.g.save()
    page.g.beginPath()
    page.g.rect(0, 0, page.out.width, s.bases[5] * big)
    page.g.clip()
    const boat = boatNow(s)
    slide(boat.art, boat.x, boat.y + bob(s))
    page.g.restore()
    wake(s)
    tackle(s)
    ripples(s)
  }) // the water hides the bottom of the hull, so the boat floats rather than hovers
  flat(pads.edge, 0)
  if (past && !leftover(s, past)) past = null
}

/* Run while the scene is on screen, at full rate, or half of it if this machine finds that hard. */
function tick(ms) {
  requestAnimationFrame(tick)
  if (!scene || !awake) return
  odd = !odd
  if (odd && scene.cost > 9) return
  const dt = Math.min(0.1, (ms - last) / 1000),
    start = performance.now()
  last = ms
  scene.dt = dt
  if (!past) {
    // hold still while new colours spread, so they land exactly on the old ones
    scene.t += dt
    scene.flock?.step(dt * 0.8 * tune.flight)
    if (scene.ready) scene.sail += dt * tune.sail
  }
  if (scene.ready) explore(scene)
  inkOn(scene, dt)
  if (ms - wet > 60) {
    wet = ms
    sparkle(scene)
  }
  frame()
  scene.cost = (scene.cost ?? 6) * 0.95 + (performance.now() - start) * 0.05
}

/* The canvas as it is now. */
function copy() {
  const c = new OffscreenCanvas(page.out.width, page.out.height)
  c.getContext('2d').drawImage(page.out, 0, 0)
  return c
}

/* Put a picture on the canvas, painted over the one before, in the colours and at the size last asked for. */
function show(s) {
  const { big, wide, high, colours, id, start } = view
  const before = scene
  scene = s
  if (s === coming) coming = null
  past =
    !still && before && s.ink === undefined && page.out.width === wide && page.out.height === high
      ? repaint(s, copy())
      : null
  if (page.out.width !== wide || page.out.height !== high) {
    page.out.width = wide
    page.out.height = high
  }
  s.big = big
  s.look = dye(s, colours)
  colourAll(s)
  sparkle(s)
  frame()
  const float = s.ready && [(s.boats[0].float * big) / wide, (s.bases[5] * big) / high] // as fractions of the canvas
  postMessage({ id: s.ready ? id : 0, ms: Math.round(performance.now() - start), float })
}

onmessage = ({ data }) => {
  if (data.canvas) {
    makers = data.makers
    for (const m of makers) m.onmessage = receive
    page.out = data.canvas
    page.g = page.out.getContext('2d')
    still = data.still
    if (!still) requestAnimationFrame(tick)
    return
  }
  if ('awake' in data) {
    awake = data.awake
    return
  }
  if (data.blank) {
    if (!scene || still) return
    Object.assign(scene, { ink: 0, late: 0, brush: undefined })
    past = null
    return frame()
  }
  if (data.play) {
    play(data.play)
    if (still && scene?.ready) frame()
    return
  }
  if (data.tune) {
    const more = data.tune.birds !== tune.birds
    tune = data.tune
    if (more && scene?.flock) {
      hatch(scene)
      if (still) frame()
    }
    return
  }
  const { seed, W, H, calm } = data,
    same = (s) => s && s.seed === seed && s.W === W && s.H === H
  view = { ...data, start: performance.now() }
  if (same(scene)) {
    coming = null
    return show(scene)
  }
  if (same(coming)) return
  makers.forEach((m, job) => m.postMessage({ seed, W, H, calm, job }))
  const s = build(seed, W, H, calm)
  if (still || (scene?.ready && scene.ink !== 0))
    coming = s // a finished picture stays up until the next one is finished too
  else {
    s.ink = 0
    show(s)
    liven(s)
  } // the first is painted in from bare paper
}
