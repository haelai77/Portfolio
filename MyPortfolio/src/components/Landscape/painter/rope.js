/* A hanging rope. Each length of it, from one thing that holds it to the next, is a chain of points that fall under gravity, keep their
   own speed and can be no further apart than the rope allows. It pulls but never pushes, so any slack droops and swings by itself. */

const LINKS = 10, // in each length
  STEP = 1 / 60, // seconds
  PASSES = 14, // of pulling the links back to their length
  DRAG = 0.975 // of its speed kept in each step

/* A new length lying straight between its ends. */
const laid = ({ from, to }) =>
  Array.from({ length: LINKS + 1 }, (_, i) => {
    const x = from[0] + ((to[0] - from[0]) * i) / LINKS,
      y = from[1] + ((to[1] - from[1]) * i) / LINKS
    return { x, y, u: x, v: y } // u and v are where it was a step ago
  })

/* A line of points as one chain, with its points evenly spaced along it so that no link starts out stretched. */
function even(points) {
  const along = [0] // how far along the line each point is
  points.slice(1).forEach((p, i) => along.push(along[i] + Math.hypot(p.x - points[i].x, p.y - points[i].y)))
  return Array.from({ length: LINKS + 1 }, (_, i) => {
    const at = (along.at(-1) * i) / LINKS,
      n = Math.max(1, along.findIndex((a) => a >= at)),
      k = (at - along[n - 1]) / (along[n] - along[n - 1] || 1),
      mix = (key) => points[n - 1][key] + (points[n][key] - points[n - 1][key]) * k
    return { x: mix('x'), y: mix('y'), u: mix('u'), v: mix('v') }
  })
}

/* The chain for length `l`. One that was there before is kept. If the bolt below it has been taken off since, the two lengths that met
   there are joined, with as many points as one. `below` is the name of the length before it now. */
function chained(old, l, below) {
  const chain = old?.get(l.name)
  if (!chain) return laid(l)
  const joined = [...old].filter(([name]) => name > below && name < l.name).flatMap(([, c]) => c.slice(0, LINKS))
  return joined.length ? even([...joined, ...chain]) : chain
}

/* Pull two points together if they are further apart than one link. An end that is held does not give. */
function tighten(a, b, link, firstHeld, lastHeld) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy)
  if (d <= link || (firstHeld && lastHeld)) return
  const pull = (d - link) / d,
    share = firstHeld ? 0 : lastHeld ? 1 : 0.5
  a.x += dx * pull * share
  a.y += dy * pull * share
  b.x -= dx * pull * (1 - share)
  b.y -= dy * pull * (1 - share)
}

/* Move one length on by a step. Its first end is always held, and its last unless it is `loose`. */
function fall(chain, { from, to, long, loose }, gravity) {
  for (const p of chain) {
    const { x, y } = p
    p.x += (x - p.u) * DRAG
    p.y += (y - p.v) * DRAG - gravity * STEP * STEP
    p.u = x
    p.v = y
  }
  const hold = () => {
    ;[chain[0].x, chain[0].y] = from
    if (!loose) [chain[LINKS].x, chain[LINKS].y] = to
  }
  hold()
  for (let pass = 0; pass < PASSES; pass++)
    for (let i = 0; i < LINKS; i++) tighten(chain[i], chain[i + 1], long / LINKS, i === 0, !loose && i === LINKS - 1)
}

/* Let a chain follow its first end when that is moved a long way at once, as from hand to hand, without flinging the rest. */
function follow(chain, [x, y]) {
  const dx = x - chain[0].x,
    dy = y - chain[0].y
  if (Math.hypot(dx, dy) < 2) return
  chain.forEach((p, i) => {
    const share = 1 - i / LINKS
    p.x += dx * share
    p.u += dx * share
    p.y += dy * share
    p.v += dy * share
  })
}

/* Bring `rope`, which is kept between frames, up to `t` seconds. `lengths` says what holds it now: a number for each length, counting up from the belayer, its ends `from`
   and `to`, and how `long` it is. Returns the whole rope as a line of points. */
export function hang(rope, lengths, t, gravity) {
  const late = t - (rope.t ?? -9),
    steps = late < 0 || late > 1 ? 90 : Math.round(late / STEP) // after a gap it is left to settle first
  if (steps) rope.t = late < 0 || late > 1 ? t : rope.t + steps * STEP
  rope.chains = new Map(lengths.map((l, i) => [l.name, chained(rope.chains, l, lengths[i - 1]?.name ?? -1)]))
  if (steps) for (const l of lengths) follow(rope.chains.get(l.name), l.from)
  for (let i = 0; i < steps; i++) for (const l of lengths) fall(rope.chains.get(l.name), l, gravity)
  return lengths.flatMap(({ name, from, to, loose }) => {
    const points = rope.chains.get(name).map(({ x, y }) => [x, y])
    points[0] = from
    if (!loose) points[LINKS] = to
    return points
  })
}
