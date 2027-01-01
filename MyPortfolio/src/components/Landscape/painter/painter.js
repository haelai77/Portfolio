/* Background painter. Everything is painted in big square pixels, `big` screen pixels wide. Land is painted once, in pieces;
   each frame slides the pieces past the boat, each range at its own speed and by fractions of a pixel, so it glides. Its
   reflection is the same piece upside down, moved with it and bent by the swell. Sparkle on the water changes about 16 times
   a second. The makers paint the land and do all the colouring, so this never has to stop: new colours spread over the picture
   while both the old and the new one keep moving. */

import { birds, spread, union } from './birds.js'
import { HUES } from './boat.js'
import { DAWN, PARTS, brushed, dawnSun, inkOn, over, painted, repaint, risen, round, sketch, spreading, sunOf } from './brush.js'
import { climb, route, suit } from './climber.js'
import { aim, closeUp, look, move, spots } from './camera.js'
import { addShare, askCoat, wear } from './coat.js'
import { colour, css, pad, sunAlone } from './colour.js'
import { falling } from './falls.js'
import { makeFlock } from './flock.js'
import { JOBS, compose } from './land.js'
import { keep, recall } from './shelf.js'
import { lanterns } from './lanterns.js'
import { rigged, strung } from './lights.js'
import { CLEAR, GAPS, SPEED, brim, kept } from './materials.js'
import { page } from './page.js'
import { noise, rng } from './random.js'
import { rainfall, rings } from './rain.js'
import { play, tackle } from './tackle.js'
import { DEPTHS, slid, snowfall } from './snow.js'
import { SPILL, boatNow, bob, lap, reflect, ripples, sparkle, wake } from './water.js'

let version = '' // of the code that makes the land
let makers = [] // a line to each of the workers that paint land, one for each job in JOBS
let scene = null // the picture on show
let coming = null // the next one, shown once its land is finished
let lone = null // the sun, while it is all there is to show
let view = null // the size and colours last asked for
let tune = { birds: 1, flight: 1, sail: 4 } // how many swifts, how fast they fly and how fast the boat sails, against the usual
let unsettled = false // a picture has gone on show, and the page has yet to hear that it is fully painted in
let past = null // the change under way: the picture just replaced, and how far the new one has spread over it
let order = null, // the colouring the makers are doing
  orders = 0
let plans = 0 // requests for the brush's order
const planning = new Map() // where each answer to one goes, by request
let shelving = null // land to keep once the brush has finished, so storing it doesn't hold up a frame
let last = 0,
  wet = 0 // when the last frame was drawn, and the last sparkle
const foamed = {} // this frame's foam at the foot, and the canvases it is put together on
let glinting = null // the picture whose water has had only the top half of its new sparkle
let moving = false, // the page is being scrolled
  turn = false,
  still = false,
  awake = true,
  left = 0, // where the side panel ends across the picture, as a share of its width
  folded = 0 // when that last changed
let slow = false, // drawing half as often, as this machine can't keep up with every frame
  lates = 0, // how often frames have been coming late
  since = 0, // when it last went back to every frame
  hold = 4000, // how long it stays slow before trying that, in ms
  retry = 0 // and when it next will

/* Begin the picture for a seed at W x H pixels, from its outline. The makers add the land later. */
function build(seed, W, H, calm, { shore, sun, cloud, quiet, fade }) {
  const s = {
    seed,
    W,
    H,
    wide: W,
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
    next: GAPS.map((_, k) => ({ i: 0, x: W * [1.02, 1.08, 1.12, 1.35, 1.75][k], waiting: false })),
    sail: 0,
    dt: 0,
    rest: 12,
    calm,
    long: 1024,
    tall: Math.round(H * 0.13),
    flock: null,
    gust: noise(`${seed}/gust`),
    sparks: [0, 1].map(() => new ImageData(W, H - shore)),
    air: [0, 1, 2, 3].map(() => new ImageData(W, Math.ceil(H * 0.62))),
    pads: {},
    t: 0,
  }
  return hatch(s, still ? undefined : 0) // it gathers while the land is being made, unless nothing is to move
}

/* Give a picture its flock, already `flown` some steps. */
function hatch(s, flown) {
  const { seed, W, H, sun, calm } = s,
    { u, from } = spread(W, H),
    v = H / 200
  s.flock = makeFlock(seed, Math.round((calm ? 130 : 70) * tune.birds), {
    x: sun.x / u + from,
    y: sun.y / v,
    r: sun.r / u,
  }, flown)
  return s
}

/* What a picture's land is kept under. */
const nameOf = ({ seed, W, H, calm }) => [version, seed, W, H, calm].join()

/* Get the sun ready to come up by itself on the empty canvas. */
function dawn({ seed, W, H, calm }) {
  if (scene) return
  Object.assign(page.out, { width: view.wide, height: view.high })
  const { sun, shore } = compose(seed, W, H, calm)
  lone = Object.assign(sunAlone({ seed, sun, shore }, view.colours), { sun, shore, W, ink: -DAWN, view })
}

/* Bring that sun up by `dt` seconds. It keeps its own clock until the coming picture's sky is there, then that picture's, so the
   picture goes on from where the sun has got to. */
function rise(dt) {
  const clock = coming.place ?? lone
  clock.ink = Math.min(0, clock.ink + dt)
  page.g.clearRect(0, 0, page.out.width, page.out.height)
  dawnSun(lone, view.big, risen(clock.ink))
}

/* Get everything for the picture that is coming. Its land may have been kept from an earlier visit; if not, the makers paint it.
   With nothing on show yet (`first`), the sun is drawn at once, and the sky is laid out by a maker rather than here, so the
   sun's first frames never wait; the sky and water are then coloured before any land is made. Only while that sun is alone,
   though: with an unfinished picture of another size still on show, `add` colours no sky first, so would never ask for the
   land held back here. */
async function gather(s, first) {
  const { seed, W, H, calm } = s
  if (first) dawn(s)
  makers[0].postMessage({ seed, W, H, calm, job: 'sky' })
  const lands = await recall(nameOf(s))
  if (s !== coming) return
  if (lands) {
    s.lands = lands
    return settle(s)
  }
  JOBS.forEach((_, job) =>
    first && lone && !s.place && job === 0 ? (s.after = true) : makers[job].postMessage({ seed, W, H, calm, job }),
  ) // the first maker colours the sky before it paints its land, so the sun is not kept waiting
}

/* Take in part of a picture that is still being made. The same part can come twice, if this picture was asked for, dropped and
   asked for again. */
function add(s, { sky, job, land }) {
  if (sky ? s.place : s.lands[job]) return
  if (sky) s.place = build(s.seed, s.W, s.H, s.calm, sky)
  else s.lands[job] = land
  if (sky && lone && s === coming && !scene) {
    s.place.ink = lone.ink // painted in from bare paper, from where the sun has got to
    if (!JOBS.every((_, i) => s.lands[i])) send(s.place)
    plan(s.place, ['sky', 'water'], 0) // on the maker that holds back its land for them
    if (s.after) makers[0].postMessage({ seed: s.seed, W: s.W, H: s.H, calm: s.calm, job: 0 })
    s.after = false
  }
  if (land && JOBS.every((_, i) => s.lands[i])) {
    shelving = [nameOf(s), s.lands]
    if (still) shelve()
  }
  settle(s)
}

/* Once a picture's sky and all its land are there, put them together and send it to be coloured. */
function settle(s) {
  if (!s.place || !JOBS.every((_, i) => s.lands[i])) return
  const made = Object.assign({ layers: SPEED.map(() => []) }, ...s.lands.map(({ bases, boats, mists }) => ({ bases, ...(boats && { boats, mists }) })))
  made.tops = made.mists.map((m) => m && Math.floor(m.findIndex((v) => v) / s.W)) // the first row each bank of mist reaches
  for (const p of s.lands.flatMap((l) => l.pieces).sort((a, b) => b.x - a.x)) made.layers[p.k].push(p)
  s.place.made = made // kept apart until it has its colours, as the sky may already be on show
  if (s.place.ink !== undefined) {
    s.place.strokes ??= {} // shared with the copy below
    plan({ ...s.place, ...made }, PARTS)
  }
  send(s.place)
}

/* Have the makers work out, ahead of the brush, the order in which it reaches each point of these parts of picture `s`. Copies
   of the picture share its `strokes`, so the answers reach them all. `at` sends them all to one maker. */
function plan(s, parts, at) {
  const strokes = (s.strokes ??= {})
  parts.forEach((part, i) => {
    if (part in strokes) return
    strokes[part] = null // on its way
    planning.set(++plans, strokes)
    makers[at ?? i % makers.length].postMessage({ strokes: plans, part, sketch: sketch(s, part) })
  })
}

/* Keep the land waiting to be kept. */
function shelve() {
  if (shelving) keep(...shelving)
  shelving = null
}

/* Have the makers colour a picture as last asked for, or to match the sun while that is all there is to show: newer colours then
   spread from it like any others (`finish`). While they are still colouring this same picture, it is asked for again
   once they finish, in whatever colours are wanted by then: the makers take requests in turn, so asking at every click would
   queue up colourings that nobody will see, and the last one would come late. */
function send(s) {
  if (order?.s === s && order.left) return void (order.again = true)
  order = askCoat(s, lone?.view ?? view, makers, ++orders)
}

/* Ask for land well before it comes into view, one piece at a time so the makers stay free for new colours, and forget what has
   gone. */
function explore(s) {
  s.next.forEach((n, k) => {
    const gone = s.sail * SPEED[k]
    if (!kept(s.calm, k) || s.next.some((m) => m.waiting) || n.x - gone > s.W * 1.6) return
    s.layers[k] = s.layers[k].filter((p) => p.x + p.w / p.fine > gone - 40)
    n.waiting = true
    makers[k % makers.length].postMessage({ seed: s.seed, k, i: n.i, W: s.W, H: s.H, shore: s.shore })
  })
}

/* Take in work from a maker: a share of a coat, part of a new picture, or a piece of land further on. */
const receive = ({ data }) => {
  if (data.strokes) {
    planning.get(data.strokes)[data.part] ??= data.plan
    return planning.delete(data.strokes)
  }
  if (data.coat) {
    if (data.coat !== order?.id) return
    addShare(order, data)
    const outdated = order.again && (!lone || (order.s.made && !order.land)) // beside the lone sun, only land is worth asking again for
    return !order.left && outdated ? send(order.s) : finish()
  }
  const { seed, k, i, W, H, piece } = data,
    fits = (s) => s && s.seed === seed && s.W === W && s.H === H
  if (!piece) return fits(coming) && add(coming, data)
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

/* Draw the boat, riding the swell, at the camera's `scale`. Once the camera is in, it is drawn from a picture already at that
   size, so it can still move by less than a pixel with its edges sharp. */
function sail(s, scale) {
  const { big } = s,
    boat = boatNow(s),
    { width, height } = boat.art
  let { art } = boat
  if (s.zoom === 1) {
    if (boat.close?.of !== art) {
      boat.close = new OffscreenCanvas(Math.round(width * scale), Math.round(height * scale))
      boat.close.of = art // new colours make new art
      const g = boat.close.getContext('2d')
      g.imageSmoothingEnabled = false
      g.drawImage(art, 0, 0, boat.close.width, boat.close.height)
    }
    art = boat.close
  }
  page.g.imageSmoothingEnabled = scale === 1 || s.zoom === 1
  page.g.drawImage(art, boat.x * big, (boat.y + bob(s)) * big, width, height)
}

/* The light a head lamp throws on the rock, `R` painted pixels across its half, in a few flat steps. */
function beam(R, big) {
  const art = new OffscreenCanvas((R * 2 + 1) * big, (R * 2 + 1) * big),
    g = art.getContext('2d')
  g.fillStyle = '#ffe2a0'
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      g.globalAlpha = Math.round(Math.max(0, 1 - Math.hypot(x, y) / R) * 5) * 0.11
      g.fillRect((x + R) * big, (y + R) * big, big, big)
    }
  return art
}

/* Draw the climbers, on a route that is looked for again now and then once the last one is out of view. */
function climbers(s, gone, slide) {
  const { big, look, pads } = s,
    inks = look.ramps[3]
  if (s.route && s.route.p.x + s.route.i - gone < -20) s.route = null
  if (!s.route) {
    if (s.t < s.scout) return
    s.route = route(s, s.scout === undefined)
    s.scout = s.t + 5
    if (!s.route) return
  }
  const R = Math.round((s.H / 300) * 11),
    dark = look.lanterns
  if (dark) pads.beam ??= beam(R, big)
  pads.climbers ??= suit(inks, (w, h, paint) => pad(w, h, paint, big))
  /* Fill a column of `tall` pixels. Across, it lies between screen pixels as the rock does, so ropes and bolts glide with the
     cliff rather than stepping a whole pixel at a time; down, it keeps to whole screen pixels so that no gaps show. */
  const block = (x, y, tall, hue) => {
    const top = Math.round(y * big)
    page.g.fillStyle = css(inks[HUES[hue]])
    page.g.fillRect(x * big, top, big, Math.round((y + tall) * big) - top)
  }
  climb(s.route, pads.climbers, s.t, gone, s.H / 300, {
    slide,
    block,
    glow(x, y) {
      if (dark) slide(pads.beam, x - R - 0.5, y - R - 0.5)
    },
    bulb(x, y) {
      if (!dark) return
      page.g.fillStyle = '#fffbe6'
      page.g.fillRect((x - 1) * big, (y - 1) * big, 2 * big, 2 * big)
    },
    /* One pixel of the water's glint, `shown` from 0 to 1. */
    fleck(x, y, shown) {
      page.g.globalAlpha = shown
      page.g.fillStyle = css(look.glint)
      page.g.fillRect(Math.round(x * big), Math.round(y * big), big, big)
      page.g.globalAlpha = 1
    },
  })
}

/* The snow falling at the depth of range k, if it is snowing. */
function snowing(s, k) {
  if (s.look.snow) DEPTHS.forEach((d, i) => d.k === k && snowfall(s, i, page.g, slid(s, i)))
}

/* The rain falling at the depth of range k, if it is raining. While the brush is still painting that depth in there is none,
   as a streak takes its tone from what lies under it. */
function raining(s, k) {
  if (s.look.rain && painted(s, k === 5 ? 'boat' : k) === 1) rainfall(s, k)
}

const boxes = new WeakMap() // the box round what is set in each mask, once worked out

/* The smallest box, [left, top, right, bottom], round the set values of a mask `W` wide. */
function boxOf(mask, W) {
  if (boxes.has(mask)) return boxes.get(mask)
  const box = [W, mask.length / W, -1, -1]
  for (let o = 0; o < mask.length; o++) {
    if (!mask[o]) continue
    const x = o % W,
      y = (o - x) / W
    if (x < box[0]) box[0] = x
    if (y < box[1]) box[1] = y
    if (x > box[2]) box[2] = x
    if (y > box[3]) box[3] = y
  }
  boxes.set(mask, box)
  return box
}

/* The same for a piece of land or a veil on it, in the pixels of its picture `art`: `mask` holds what is in each of its own
   pixels, `none` where there is nothing. A little is left all round, for the snow and the soft corners that go past its edge. */
function trimmed(mask, w, none, art) {
  if (boxes.has(mask)) return boxes.get(mask)
  const h = mask.length / w,
    [x0, y0, x1, y1] = boxOf(mask.map((v) => v !== none), w),
    [across, down] = [art.width / w, art.height / h],
    [l, t] = [Math.max(0, Math.floor((x0 - 8) * across)), Math.max(0, Math.floor((y0 - 8) * down))],
    box = [l, t, Math.min(art.width, Math.ceil((x1 + 9) * across)) - l, Math.min(art.height, Math.ceil((y1 + 9) * down)) - t]
  boxes.set(mask, box)
  return box
}

/* The parts of picture `s` its rim lies in, as boxes: the top, and below it whatever there is at the left and the right. */
function rims({ fade, W, pads }) {
  if (boxes.has(fade)) return boxes.get(fade)
  const top = brim(W) * 2,
    end = pads.edge.height - 1
  let [l, r] = [-1, W]
  for (let y = top; y < end - pads.foot.height + 1; y++)
    for (let x = 0; x < W; x++) {
      if (!fade[y * W + x]) continue
      if (x < W / 2) l = Math.max(l, x)
      else r = Math.min(r, x)
    }
  const all = [[0, 0, W - 1, top - 1], [0, top, l, end], [r, top, W - 1, end]]
  boxes.set(fade, all)
  return all
}

/* Draw picture `s` from back to front. Land lies between whole pixels, so its edges are smoothed by at most one screen pixel. */
function paint(s) {
  const { big, shore, pads } = s,
    /* Lay a canvas of painted pixels flat at row `y`: all of it, or only `box` of it when the rest is clear, which on a phone
       saves filling most of the screen for nothing. */
    flat = (c, y, box) => {
      page.g.imageSmoothingEnabled = false
      if (!box) return page.g.drawImage(c, 0, y * big, c.width * big, c.height * big)
      const [x0, y0] = box,
        w = Math.min(box[2], c.width - 1) - x0 + 1,
        h = Math.min(box[3], c.height - 1) - y0 + 1
      if (w > 0 && h > 0) page.g.drawImage(c, x0, y0, w, h, x0 * big, (y + y0) * big, w * big, h * big)
    },
    /* A bank of mist that rolls: it sways a few pixels to and fro and thickens and thins, at its own pace for each range. */
    roll = (c, y, k) => {
      const x = Math.sin(s.t * 0.11 + k * 1.9) * 5 + Math.sin(s.t * 0.047 + k) * 3
      page.g.globalAlpha = 0.82 + 0.18 * Math.sin(s.t * 0.23 + k * 2.3)
      page.g.imageSmoothingEnabled = true
      page.g.drawImage(c, x * big, y * big, c.width * big, c.height * big)
      page.g.globalAlpha = 1
    },
    /* Lay a picture down where it has slid to: all of it, or only `box` of it, [left, top, width, height] in its own pixels. */
    slide = (c, x, y, box = [0, 0, c.width, c.height]) => {
      const [l, t, w, h] = box
      page.g.imageSmoothingEnabled = true
      if (w > 0 && h > 0 && x * big < page.out.width && x * big + c.width > page.from) page.g.drawImage(c, l, t, w, h, x * big + l, y * big + t, w, h)
    }
  const shot = s.zoom ? aim(s) : null // the camera is in, or on its way
  if (s.ink !== undefined) {
    page.g.fillStyle = s.look.page
    page.g.fillRect(0, 0, page.out.width, page.out.height)
    dawnSun((s.alone ??= sunOf(s)), big, risen(s.ink)) // it comes first, and the sky spreads out from it
  }
  brushed(s, 'sky', () => {
    flat(pads.sky, 0)
    round(s)
    twinkle(s)
  })
  brushed(s, 'water', () => {
    reflect(s)
    flat(pads.sparks[1], shore)
    if (s.look.rain) rings(s, css)
  })
  s.layers.forEach((list, k) => {
    const gone = s.sail * SPEED[k]
    if (k === 4) lanterns(s, 0, s.bases[4])
    brushed(s, k, () => {
      for (const p of list) {
        for (const v of p.veils) slide(v.art, v.x - gone, v.y, trimmed(v.m, v.w, 0, v.art))
        slide(p.art, p.x - gone, p.y, trimmed(p.t, p.w, CLEAR, p.art))
        strung(s, p, k, gone)
        if (p.flow) slide(falling(p.flow, s.t), p.x - gone + p.flow.x, p.y + p.flow.y)
      }
      if (k === 3) climbers(s, gone, slide)
      if (pads.mists[k]) roll(pads.mists[k], s.tops[k], k)
      if (k > 2) for (const p of list) lap(s, p, k)
      snowing(s, k)
      raining(s, k)
      if (k === 1 || k === 3) {
        // a band of drifting fog in the far range, and a fainter, quicker one low in front of the near cliffs
        const near = k === 3,
          x = -((s.t * (near ? 5 : 2) + (near ? s.long / 2 : 0)) % s.long),
          y = shore - Math.round(s.tall * (near ? 0.55 : 0.9))
        page.g.globalAlpha = near ? 0.55 : 1
        slide(pads.drift, x, y)
        slide(pads.drift, x + s.long, y)
        page.g.globalAlpha = 1
      }
    })
    const flight = [0, 2, 3, 4].indexOf(k)
    if (flight >= 0) flat(pads.air[flight], 0, pads.air[flight].held) // only where there are birds
    for (const { spot } of s.sitters) {
      if (spot.k !== k) continue
      const art = pads.sitting[k][spot.way > 0 ? 1 : 0],
        n = art.width / big
      slide(art, spot.x - (n >> 1) - gone, spot.y - n + 1)
    } // they ride on the tree, so they move exactly as it does
  })
  page.g.globalAlpha = 1 - (s.zoom ?? 0)
  brushed(s, 'sky', () => flat(pads.hush, 0, s.quiet && boxOf(s.quiet, s.W))) // behind the words the land melts into the sky
  page.g.globalAlpha = 1
  lanterns(s, s.bases[4], s.bases[5])
  if (!shot) page.g.save()
  s.scale = shot ? closeUp(s, shot) : 1
  brushed(s, 'boat', () => {
    page.g.save()
    page.g.beginPath()
    page.g.rect(0, 0, page.out.width, s.bases[5] * big)
    page.g.clip()
    sail(s, s.scale)
    page.g.restore()
    rigged(s, bob(s))
    wake(s)
    tackle(s)
    ripples(s)
    snowing(s, 5)
    raining(s, 5)
  }) // the water hides the bottom of the hull, so the boat floats rather than hovers
  lanterns(s, s.bases[5], s.H)
  page.g.restore()
  if (s.calm) {
    /* A wide picture's slight rim, round its top and sides, is in its own page colour, and so changes with the picture: rubbed
       out instead, it would jump out as a frame the moment the page changed colour beneath an old picture. */
    for (const box of rims(s)) flat(pads.edge, 0, box)
    /* The left side's starts on the screen pixel where the side panel ends, or the one before it. Kept to whole painted
       pixels it could start up to half of one late, and leave a bright sliver of picture beside the panel. */
    page.g.drawImage(pads.side, Math.floor(left * s.W * big) - 1, 0, pads.side.width * big, s.H * big)
  }
}

/* Thin what is on the page into it, as picture `s` does at its foot. It is rubbed out, not painted over in the page's
   colour: the page itself shows through, so the two still agree while the page has changed its colours and the picture
   has yet to. Done once to the finished frame, as rubbing each of two pictures out and then laying one over the other
   would leave more of them than either has alone. */
function melt(s) {
  const { big } = s
  page.g.globalCompositeOperation = 'destination-out'
  const foot = foam(s)
  page.g.imageSmoothingEnabled = true
  page.g.drawImage(foot, 0, (s.H - foot.height) * big, foot.width * big, foot.height * big)
  page.g.globalCompositeOperation = 'source-over'
}

/* All that is rubbed out of the foot of picture `s` this frame, as one canvas. The waves roll toward us, gliding by less
   than a pixel a frame: each sheet moves down at its own pace and drifts its own way. They are used twice. First cut out
   of the page where it has taken over, so glimmers of the water show through it in the waves' shapes; then added above,
   where the picture is only starting to thin. It has no colour, so while one picture spreads over another of the same
   place and time, it is put together once for the two. */
function foam(s) {
  const { sheets, veil, glint } = s.pads.swell,
    [w, h] = [sheets[0].width, sheets[0].height],
    key = [s.seed, w, h].join(),
    age = s.t - foamed.t
  /* The waves glide by a small part of a pixel in a frame, so on a fast screen every other frame's are as good as new. */
  if (foamed.key === key && age >= 0 && age < 1 / 45) return foamed.all
  if (foamed.all?.width !== w || foamed.all.height !== h) Object.assign(foamed, { all: new OffscreenCanvas(w, h), part: new OffscreenCanvas(w, h) })
  const all = foamed.all.getContext('2d'),
    part = foamed.part.getContext('2d'),
    wrap = (v, n) => ((v % n) + n) % n,
    surge = (speeds, where) => {
      part.imageSmoothingEnabled = true
      part.globalCompositeOperation = 'source-over'
      part.clearRect(0, 0, w, h)
      sheets.forEach((sheet, i) => {
        const [x, y] = [wrap(s.t * speeds[i][0], w), wrap(s.t * speeds[i][1], h)]
        for (const X of [x - w, x]) for (const Y of [y - h, y]) part.drawImage(sheet, X, Y)
      })
      part.globalCompositeOperation = 'destination-in'
      part.drawImage(where, 0, 0, w, h)
    }
  surge([[-2.5, 5], [3, 4]], glint)
  all.globalCompositeOperation = 'copy'
  all.drawImage(s.pads.foot, 0, 0)
  all.globalCompositeOperation = 'destination-out'
  all.drawImage(foamed.part, 0, 0)
  surge([[2, 6], [-3, 3.5]], veil)
  all.globalCompositeOperation = 'source-over'
  all.drawImage(foamed.part, 0, 0)
  Object.assign(foamed, { key, t: s.t })
  return foamed.all
}

/* Keep the old picture moving while the new one spreads over it. In the same place they share the boat's way, the flock, the
   glints and the brush, if it is still painting them in, so those are only worked out once and put in the old colours. */
function follow(old, s) {
  const { t, sail, zoom, flock, sitters, pads, ink, late, brush } = s
  if (old.flock !== flock) return birds(old)
  Object.assign(old, { t, sail, zoom, sitters: old.ready ? sitters : [], ink, late, brush })
  pads.air.forEach((air, i) => tint(old.pads.air[i], air, old.look.birds[Math.min(3, i + 1)]))
}

/* Give picture `s` the glints another of the same place has now, in its own colours. */
function glints(s, from) {
  s.pads.sparks ??= from.pads.sparks.map((c) => new OffscreenCanvas(c.width, c.height))
  from.pads.sparks.forEach((c, i) => tint(s.pads.sparks[i], c, i ? s.look.glint : s.look.warm))
  s.pads.sparks.turn = (s.pads.sparks.turn ?? 0) + 1
}

/* Copy what is on one canvas to another, all in one colour. Of birds, only the box round where they were and are now. */
function tint(c, from, colour) {
  const g = c.getContext('2d'),
    [x0, y0, x1, y1] = c.held && from.held ? union(c.held, from.held) : [0, 0, c.width - 1, c.height - 1]
  c.held = from.held
  g.save()
  g.beginPath()
  g.rect(x0, y0, Math.max(0, x1 - x0 + 1), Math.max(0, y1 - y0 + 1))
  g.clip()
  g.globalCompositeOperation = 'copy'
  g.drawImage(from, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = css(colour)
  g.fillRect(0, 0, c.width, c.height)
  g.restore()
}

/* The first screen pixel across worth painting. A wide picture runs on behind the side panel, where it can't be seen. All of
   it is painted while the panel folds, and for a moment after, and with the camera in. */
function shown() {
  if (!scene.calm || scene.zoom || performance.now() - folded < 1000) return 0
  return Math.max(0, Math.floor((left - 0.01) * page.out.width)) // and a little of what is behind it
}

/* Draw one frame: the picture on show, over what is left of the one before. */
function frame() {
  const { g } = page
  page.from = shown()
  g.save()
  g.beginPath()
  g.rect(page.from, 0, page.out.width, page.out.height)
  g.clip()
  birds(scene)
  if (past) {
    follow(past.from, scene)
    over(scene, past, () => paint(past.from), () => paint(scene))
  } else paint(scene)
  melt(scene)
  g.restore()
}

/* Move a picture on by `dt` seconds. */
function live(s, dt) {
  s.t += dt
  s.flock?.step(dt * 0.8 * tune.flight)
  if (s.ready) s.sail += dt * tune.sail * (1 - (s.zoom ?? 0)) // it stops while someone is fishing
}

/* Whether to draw half as often, by how the last frame went. It took too long to work out, or frames keep coming late: the
   screen is then showing fewer than are drawn, unevenly, and the rest are wasted work and heat. Every frame is tried again
   after a while, and a longer while each time that doesn't last. `ms` is now and `gap` the time since the last frame. */
function strained(ms, gap) {
  if (slow) {
    if (ms < retry || scene.cost > 7) return true
    slow = false
    lates = 0
    since = ms
    return false
  }
  const settled = scene.ink === undefined && !past && gap < 250 // being painted in, frames are late for a moment; a long gap is the page coming back
  if (settled) lates = Math.max(0, lates + (gap > 25 ? 1 : -0.1))
  if (lates <= 6 && !(scene.cost > 9)) return false
  hold = ms - since < 10000 ? Math.min(hold * 2, 60000) : 4000
  retry = ms + hold
  return (slow = true)
}

/* Run while the scene is on screen, about 60 times a second however fast the screen is, or half that if this machine can't
   keep up or the page is being scrolled: every frame redraws the whole picture, which would make the scrolling stutter. */
function tick(ms) {
  requestAnimationFrame(tick)
  if (!awake) return
  if (!scene) {
    if (lone && coming) rise(last ? Math.min(0.25, (ms - last) / 1000) : 0) // by the clock, so a late frame catches up
    last = ms
    return
  }
  if (ms - last < (slow || moving ? 30 : 13)) return
  if (!moving) strained(ms, ms - last)
  const dt = Math.min(0.1, (ms - last) / 1000),
    ink = Math.min(0.25, (ms - last) / 1000), // the brush keeps to the clock, so a late frame catches up
    start = performance.now()
  last = ms
  scene.dt = dt
  move(scene, dt)
  live(scene, dt)
  coming?.place?.flock.step(0.05)
  if (past && !spreading(past, past.hurry ? dt * 3 : dt)) {
    past = null
    if (order) finish()
  }
  if (past && past.from.flock !== scene.flock) live(past.from, dt)
  arrived()
  if (scene.ready && !past && scene.ink === undefined) explore(scene) // land further on can wait until the brush is done
  if (scene.ink === undefined) shelve()
  inkOn(scene, ink)
  if (glinting) {
    sparkle(glinting, 0.5, 1)
    glinting = null
    if (past && past.from.flock === scene.flock) glints(past.from, scene)
  } else if (ms - wet > 60) {
    wet = ms
    const apart = past && past.from.flock !== scene.flock // two places: their waters take turns
    turn = apart && !turn
    glinting = turn ? past.from : scene
    sparkle(glinting, 0, 0.5) // the bottom half follows on the next frame, so no one frame has all of it to do
    if (past && !apart) glints(past.from, scene)
  }
  frame()
  scene.cost = (scene.cost ?? 6) * 0.95 + (performance.now() - start) * 0.05
}

/* Tell the page, once, that the picture on show is all there: brushed in, and spread right over the one before it. */
function arrived() {
  if (!unsettled || !scene?.ready || past || scene.ink !== undefined) return
  unsettled = false
  postMessage({ id: view.id, settled: true })
}

/* Show the picture the makers have coloured, once every share is in and the last change is over. That one is hurried along. */
function finish() {
  if (order.left) return
  if (past && awake) return void (past.hurry = true)
  const { s, view: { wide, high, id, start } } = order,
    before = scene,
    next = Object.assign(wear(order, SPILL), { view: order.view }),
    fits = page.out.width === wide && page.out.height === high,
    whole = before?.ready && next.ready && before.ink === undefined && next.ink === undefined,
    recoloured = s === before && before.ink !== undefined && before.view !== next.view, // while it is still being painted in
    newer = lone && lone.view !== view // other colours have been asked for since the sun came up
  order = null
  next.alone = null // it was in the old colours
  if (s === coming?.place) {
    if (next.ready) coming = null
    else coming.place = next
  }
  if (before && s !== before) Object.assign(next, { t: before.t, rest: before.t + 12 }) // the swell carries on
  past = !still && fits && (whole || recoloured) ? repaint(next, before) : null
  if (past) before.dt = 1e-9 // the rod's clock is shared, and must not run twice as fast
  if (!fits) Object.assign(page.out, { width: wide, height: high })
  scene = next
  lone = null
  if (s === before && before.pads.sparks) glints(next, before)
  else sparkle(next)
  wet = last + 60 // the next frame has enough to do
  glinting = null
  if (!past) frame()
  postMessage({ id, turning: true })
  postMessage({ id: next.ready ? id : 0, ms: Math.round(performance.now() - start), spots: next.ready && spots(next) })
  unsettled = true
  arrived()
  if (newer) send(next)
}

onmessage = ({ data }) => {
  if (data.canvas) {
    makers = data.makers
    version = data.version
    for (const m of makers) m.onmessage = receive
    page.out = data.canvas
    page.g = page.out.getContext('2d')
    still = data.still
    if (!still) requestAnimationFrame(tick)
    return
  }
  if ('moving' in data) {
    moving = data.moving
    return
  }
  if ('awake' in data) {
    awake = data.awake
    return
  }
  if ('left' in data) {
    left = data.left
    folded = performance.now()
    if (still && scene?.ready) frame()
    return
  }
  if (data.blank) {
    if (!scene || still) return
    Object.assign(scene, { ink: -DAWN, late: 0, brush: undefined })
    plan(scene, PARTS)
    past = null
    frame()
    if (order) finish()
    return
  }
  if (data.play) {
    if ('close' in data.play) {
      look(data.play)
      if (scene?.ready) postMessage({ id: view.id, spots: spots(scene) })
    } else play(data.play)
    if (still && scene?.ready) {
      move(scene, 0, true)
      frame()
    }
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
  if (same(coming)) {
    const { place } = coming
    if (place && (place.ink !== undefined || order?.s === place)) send(place)
    return
  }
  if (same(scene)) {
    coming = null
    return send(scene)
  }
  if (order?.s !== scene) order = null // that picture is no longer wanted
  coming = { seed, W, H, calm, lands: [] }
  gather(coming, !still && !(scene?.ready && !(scene.ink <= 0))) // a finished picture stays up until the next one is finished too
}
