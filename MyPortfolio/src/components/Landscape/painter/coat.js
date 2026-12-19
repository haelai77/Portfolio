/* Colours a picture in the makers, away from the painter, so the picture on show never has to stop for new colours. The painter
   asks with `askCoat`, every maker does a share with `coat`, and the painter puts the result on with `wear`. */

import { colour, dye, pads } from './colour.js'
import { noise } from './random.js'
import { drifting } from './place.js'
import { unrig } from './tackle.js'

/* ---- In the painter ---- */

/* A piece without its colours, to send to a maker. Its string lights stay behind too: they hold a canvas, which cannot be sent,
   and only the painter draws them. Its lying snow goes with it, so a maker never has to work that out again. */
const bare = ({ art, echo, close, feet, flow, veils, lit, ...p }) => ({ ...p, veils: veils?.map(({ art, ...v }) => v) }) // eslint-disable-line no-unused-vars

/* Send picture `s` to the makers to be coloured as `view` says. Until its land is there, that is only the sky and the water.
   Returns what to `wear` once `left` is 0. */
export function askCoat(s, view, makers, id) {
  const { seed, W, H, wide, shore, sun, cloud, quiet, fade, bases, mists, tops, long, tall, layers, boats } = { ...s, ...s.made },
    land = boats.length > 0,
    items = land ? [...layers.flatMap((list, k) => list.map((p) => ({ p, k }))), ...boats.map((p) => ({ p, k: 5 }))] : [],
    shares = makers.map((_, i) => ({ items: [], size: i ? 0 : W * H * 3 })) // the first also does the sky, the mist and the edges
  for (const item of items.sort((a, b) => b.p.t.length - a.p.t.length)) {
    const share = shares.reduce((a, b) => (b.size < a.size ? b : a))
    share.items.push(item)
    share.size += item.p.t.length
  }
  const busy = shares.filter((share, i) => !i || share.items.length)
  busy.forEach((share, i) =>
    makers[i].postMessage({
      coat: id,
      share: i,
      colours: view.colours,
      items: share.items.map(({ p, k }) => ({ p: bare(p), k })),
      s: { seed, W, H, wide, shore, sun, cloud, bases, big: view.big, ...(!i && { quiet, fade, mists, tops, long, tall, land }) },
    }),
  )
  return { id, s, view, land, left: busy.length, shares: busy, done: new Map(), look: null, pads: null }
}

/* Take in one maker's share of a coat. */
export function addShare(order, { share, look, pads, pieces }) {
  order.left--
  order.look = look
  order.pads ??= pads
  pieces.forEach((p, i) => order.done.set(order.shares[share].items[i].p, p))
}

/* The picture an order was for, in its new colours. It is a copy, so the old one can stay on show beside it. */
export function wear({ s, view, land, look, pads, done }, spill) {
  const { W, H, shore, seed } = s,
    { big } = view,
    whole = { ...s, ...s.made }, // with the land that was waiting for its colours
    next = { ...whole, made: null, big, look: { ...look, hue: noise(`${seed}/hue`).n }, ready: land },
    dress = (p, k) => {
      const { veils, ...art } = done.get(p) ?? {},
        q = { ...p, ...art, veils: p.veils?.map((v, i) => ({ ...v, art: veils?.[i] })) }
      if (!done.has(p)) colour(next, q, k) // it came while the rest was being coloured
      return q
    }
  next.pads = { ...pads, glass: new OffscreenCanvas((W + spill * 2) * big, (H - shore) * big) }
  next.layers = whole.layers.map((list, k) => list.map((p) => dress(p, k)))
  next.boats = whole.boats.map((p) => dress(p, 5))
  return next
}

/* ---- In a maker ---- */

let mist = null // the last mist made, and what for

/* Turn every canvas in a nest of lists and objects into a picture that can be handed over, and list those in `out`. */
function pack(v, out) {
  if (v instanceof OffscreenCanvas) {
    out.push(v.transferToImageBitmap())
    return out.at(-1)
  }
  if (Array.isArray(v)) return v.map((w) => pack(w, out))
  if (typeof v !== 'object') return v
  return v && Object.fromEntries(Object.entries(v).map(([k, w]) => [k, pack(w, out)]))
}

/* Colour one share. Returns the answer, and what in it to hand over rather than copy. */
export function coat({ coat: id, share, colours, items, s }) {
  const given = []
  s.look = dye(s, colours)
  const pieces = items.map(({ p, k }) => {
    const fresh = !p.dips && k < 5
    if (k === 5) unrig(p)
    colour(s, p, k)
    const { t, x, w, h, dips, loose } = p
    return { ...pack({ art: p.art, echo: p.echo, flow: p.flow, veils: (p.veils ?? []).map((v) => v.art) }, given), ...(fresh && { t, x, w, h, dips, loose }), ...(p.snow && { snow: p.snow }) }
  })
  if (s.land) {
    const key = [s.seed, s.long, s.tall].join()
    if (mist?.key !== key) mist = { key, made: drifting(s.seed, s.long, s.tall) }
    s.mist = mist.made
  }
  const around = s.quiet && pack(pads(s), given),
    { sky, plain, pool, hue, ...look } = s.look // eslint-disable-line no-unused-vars
  return [{ coat: id, share, look, pads: around, pieces }, given]
}
