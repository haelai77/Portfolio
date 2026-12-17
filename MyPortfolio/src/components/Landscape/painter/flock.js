/* A murmuration of swifts. makeFlock(seed, count, sun) -> {birds, seen(bird), step(dt)}.
   x right, y down, z away from us. Each bird watches its 7 nearest neighbours (not a radius), cannot see behind,
   turns only by banking, flies near a cruise speed, circles a wandering roost, and swaps flap bursts for glides.
   Three things shape the flock: splits (the roost divides), agitation waves (a roll copied bird to bird), and
   screaming parties (a dozen birds race off, then rejoin). */

import { clamp } from './materials.js'
import { noise, rng } from './random.js'

const H = 1 / 30,
  NEAR = 7,
  CELL = 14,
  NX = 29,
  NY = 11,
  NZ = 11,
  TAU = Math.PI * 2

const BOX = { x0: 20, x1: 345, y0: 12, y1: 100, z0: -12, z1: 124 }

const GRAVITY = 60,
  CRUISE = 46,
  SPACE = 13.5,
  MAX_ROLL = 1.2,
  BLIND = -0.8,
  WAVE = { last: 0.6, delay: 0.07, rest: 3 }

/* 0 below a, 1 above b, and a smooth rise between. */
const smooth = (a, b, v) => {
  v = clamp((v - a) / (b - a), 0, 1)
  return v * v * (3 - 2 * v)
}

/* Make a flock of `count` swifts, already warmed up and flying. They keep off the circle `sun` {x, y, r}, so it stays clear. */
export const makeFlock = (seed, count = 140, sun = null, flown = 150) => {
  const r = rng(seed, 'flock'),
    air = noise(`${seed}/flock`).n,
    phase = Array.from({ length: 12 }, r)
  const head = new Int32Array(NX * NY * NZ),
    next = new Int32Array(count),
    near = new Int32Array(count * NEAR).fill(-1)
  const bestD = new Float64Array(NEAR),
    bestJ = new Int32Array(NEAR)
  let t = 0,
    spare = 0,
    tick = 0,
    apart = 0,
    splitting = false,
    nextWave = 3 + r() * 4,
    nextParty = 8 + r() * 8,
    partyEnds = 0
  const roosts = [0, 1, 2].map(() => ({ x: 0, y: 0, z: 0 }))

  /* Smooth wander in -1..1, one repeatable path for each k. */
  const wander = (k, speed) => {
    const p = phase[k] * TAU
    return 0.62 * Math.sin(t * speed + p) + 0.38 * Math.sin(t * speed * 1.73 + p * 2.3)
  }

  /* Move the main roost, the one it splits into, and the party's racing line. Low on the left, under the text. */
  const moveRoosts = () => {
    const [a, b, c] = roosts,
      gap = smooth(0.2, 0.75, wander(4, 0.27)),
      turn = t * 0.21 + phase[5] * TAU
    const x = 243 + 92 * wander(0, 0.31),
      y = 52 + 34 * wander(1, 0.43),
      z = 54 + 54 * Math.sin(t * 0.3 + phase[2] * TAU) // a slow sweep from close by to far away
    apart = gap
    const place = (o, x, y, z) => {
      const l = 1 - smooth(175, 235, x)
      o.x = clamp(x, 128, 316)
      o.y = clamp(y + (92 - y) * l, 24, 92)
      o.z = clamp(z, 2, 108)
      if (sun) {
        const dx = o.x - sun.x || 1,
          dy = o.y - sun.y,
          d = Math.hypot(dx, dy),
          want = sun.r * 2.6
        if (d < want) {
          o.y = Math.max(24, sun.y - want)
          o.x = Math.max(o.x, sun.x + 15)
        }
        o.x = Math.min(o.x, sun.x + 50)
      }
    } // roost over the sun, in open sky, never on it or behind the cliffs
    place(a, x + 62 * gap * Math.cos(turn), y + 20 * gap * Math.sin(turn), z - 20 * gap)
    place(b, x - 62 * gap * Math.cos(turn), y - 20 * gap * Math.sin(turn), z + 20 * gap)
    place(
      c,
      236 + 88 * Math.sin(t * 0.62 + phase[6] * TAU),
      58 + 30 * Math.sin(t * 0.93 + phase[7] * TAU),
      45 + 45 * Math.cos(t * 0.62 + phase[6] * TAU),
    )
  }
  moveRoosts()
  const birds = Array.from({ length: count }, (_, i) => {
    const a = r() * TAU,
      R = 22 * Math.cbrt(r()),
      up = r() * 2 - 1,
      f = Math.sqrt(1 - up * up)
    return {
      x: roosts[0].x + R * 1.6 * f * Math.cos(a),
      y: roosts[0].y + R * 0.7 * up,
      z: roosts[0].z + R * f * Math.sin(a),
      px: 0,
      py: 0,
      vx: CRUISE * 0.9,
      vy: 0,
      vz: CRUISE * (0.2 + 0.2 * r()),
      roll: 0,
      lift: 0,
      own: 0.95 + 0.1 * r(),
      group: 0,
      party: false,
      zig: -9,
      zigSide: 1,
      beat: r() * TAU,
      flapping: r() < 0.5,
      change: r() * 1.5,
      size: 0.93 + 0.14 * r(),
      id: i,
    }
  })
  const cellOf = (v, n) => clamp((v / CELL + 1) | 0, 0, n - 1)

  /* Sort birds into grid cells so neighbours are cheap to find. */
  const fillGrid = () => {
    head.fill(-1)
    birds.forEach((b, i) => {
      const c = (cellOf(b.z, NZ) * NY + cellOf(b.y, NY)) * NX + cellOf(b.x, NX)
      next[i] = head[c]
      head[c] = i
    })
  }

  /* Find the 7 nearest birds that bird i can see; look wider only if it is alone. */
  const look = (i) => {
    const b = birds[i],
      v = Math.hypot(b.vx, b.vy, b.vz),
      cx = cellOf(b.x, NX),
      cy = cellOf(b.y, NY),
      cz = cellOf(b.z, NZ)
    for (let ring = 1, n = 0; ring <= 3 && n < NEAR; ring += 2) {
      n = 0
      for (let z = Math.max(0, cz - ring); z <= Math.min(NZ - 1, cz + ring); z++)
        for (let y = Math.max(0, cy - ring); y <= Math.min(NY - 1, cy + ring); y++)
          for (let x = Math.max(0, cx - ring); x <= Math.min(NX - 1, cx + ring); x++)
            for (let j = head[(z * NY + y) * NX + x]; j >= 0; j = next[j]) {
              const o = birds[j]
              if (j === i || o.party !== b.party) continue
              const dx = o.x - b.x,
                dy = o.y - b.y,
                dz = o.z - b.z,
                d = dx * dx + dy * dy + dz * dz
              if (n === NEAR && d >= bestD[n - 1]) continue
              if (dx * b.vx + dy * b.vy + dz * b.vz < BLIND * v * Math.sqrt(d)) continue
              let k = n < NEAR ? n++ : n - 1
              for (; k > 0 && bestD[k - 1] > d; k--) {
                bestD[k] = bestD[k - 1]
                bestJ[k] = bestJ[k - 1]
              }
              bestD[k] = d
              bestJ[k] = j
            }
      for (let k = 0; k < NEAR; k++) near[i * NEAR + k] = k < n ? bestJ[k] : -1
    }
  }

  /* Start the flock-wide events: a split, an agitation wave, a screaming party. */
  const events = () => {
    if (!splitting && apart > 0.12) {
      // cut the flock across the line between the two roosts
      splitting = true
      const [a, b] = roosts,
        n = [a.x - b.x, a.y - b.y, a.z - b.z],
        s = birds.map((o) => o.x * n[0] + o.y * n[1] + o.z * n[2])
      const cut = [...s].sort((p, q) => p - q)[(count * (0.3 + 0.35 * r())) | 0]
      birds.forEach((o, i) => {
        o.group = s[i] > cut ? 0 : 1
      })
    } else if (splitting && apart < 0.04) splitting = false
    if (t > nextWave) {
      // the bird at one edge rolls first
      nextWave = t + 4 + 5 * r()
      const a = r() * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        side = r() < 0.5 ? -1 : 1
      const first = birds.reduce((p, q) => (q.x * c + q.z * s > p.x * c + p.z * s ? q : p))
      first.zig = t
      first.zigSide = side
    }
    if (t > nextParty) {
      // nearest birds to a random one peel off
      const lead = birds[(r() * count) | 0],
        d = (o) => Math.hypot(o.x - lead.x, o.y - lead.y, o.z - lead.z)
      for (const o of [...birds].sort((p, q) => d(p) - d(q)).slice(0, Math.round(count * 0.1))) o.party = true
      partyEnds = t + 7 + 4 * r()
      nextParty = partyEnds + 9 + 9 * r()
    } else if (partyEnds && t > partyEnds) {
      partyEnds = 0
      for (const o of birds) o.party = false
    }
  }

  /* Decide where one bird wants to go, then fly it there: roll, pull, speed, flap or glide. */
  const fly = (b, i) => {
    let ax = 0,
      ay = 0,
      az = 0,
      n = 0,
      mx = 0,
      my = 0,
      mz = 0,
      wx = 0,
      wy = 0,
      wz = 0
    for (let k = 0; k < NEAR; k++) {
      const j = near[i * NEAR + k]
      if (j < 0) break
      const o = birds[j],
        dx = o.x - b.x,
        dy = o.y - b.y,
        dz = o.z - b.z,
        d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.01
      if (d < SPACE) {
        const push = (120 * (1 - d / SPACE)) / d
        ax -= dx * push
        ay -= dy * push
        az -= dz * push
      }
      mx += dx
      my += dy
      mz += dz
      wx += o.vx
      wy += o.vy
      wz += o.vz
      n++
      const age = t - o.zig
      if (age > WAVE.delay && age < WAVE.last && t - b.zig > WAVE.rest) {
        b.zig = t
        b.zigSide = o.zigSide
      }
    }
    if (n) {
      const edge = Math.min(1, Math.hypot(mx, my, mz) / n / SPACE),
        pull = (0.4 + 2.8 * edge) / n // edge birds press inwards
      ax += mx * pull + (wx / n - b.vx) * 3.4
      ay += my * pull + (wy / n - b.vy) * 3.4
      az += mz * pull + (wz / n - b.vz) * 3.4
    }
    const home = roosts[b.party ? 2 : splitting ? b.group : 0],
      hx = home.x - b.x,
      hy = home.y - b.y,
      hz = home.z - b.z,
      hd = Math.hypot(hx, hy, hz) + 0.01
    const call = ((b.party ? 75 : 46) * smooth(8, 85, hd)) / hd
    ax += hx * call
    ay += hy * call * 1.3
    az += hz * call
    ax += 26 * (air(b.x * 0.018, b.z * 0.018, t * 0.35) - 0.5)
    ay += 30 * (air(b.x * 0.02 + 50, b.z * 0.02, t * 0.4) - 0.5)
    az += 26 * (air(b.x * 0.018, b.z * 0.018 + 90, t * 0.35) - 0.5)
    const inText = (1 - smooth(195, 240, b.x)) * (1 - smooth(76, 96, b.y))
    ax += 130 * inText
    ay += 60 * inText
    if (sun) {
      const dx = b.x - sun.x,
        dy = b.y - sun.y,
        d = Math.hypot(dx, dy) + 0.01,
        off = (420 * (1 - smooth(sun.r * 1.1, sun.r * 2.3, d))) / d
      ax += dx * off
      ay += dy * off - off * d * 0.6
    }
    if (b.blocked) {
      ay -= 85
      if (sun && b.x > sun.x + 40) ax -= 45
    } // rock is in the way of its next depth, so it climbs over the ridge
    ax += wallX(b.x)
    ay += wallY(b.y)
    az += wallZ(b.z)

    const v = Math.hypot(b.vx, b.vy, b.vz),
      fx = b.vx / v,
      fy = b.vy / v,
      fz = b.vz / v,
      flat = Math.hypot(fx, fz) + 1e-6
    const sx = -fz / flat,
      sz = fx / flat,
      ux = sz * fy,
      uy = -flat,
      uz = -sx * fy // right wing, and "up" at right angles to flight
    let side = ax * sx + az * sz
    const up = ax * ux + ay * uy + az * uz,
      push = ax * fx + ay * fy + az * fz
    if (push < 0) side -= (side * 0.8 + b.roll * 40 > 0 ? 1 : -1) * push * 0.6 // cannot brake, so wheel round instead
    const age = (t - b.zig) / WAVE.last,
      zig = age < 1 ? 1.15 * Math.sin(age * TAU) * b.zigSide : 0
    const want = clamp(Math.atan(side / GRAVITY) + zig, -MAX_ROLL, MAX_ROLL),
      rollIn = Math.abs(want) > Math.abs(b.roll)
    b.roll += ((want - b.roll) * H) / (rollIn ? 0.13 : 0.24)
    b.lift += ((clamp(up, -70, 70) - b.lift) * H) / 0.2
    const turn = GRAVITY * Math.tan(b.roll),
      cruise = CRUISE * b.own * (b.party ? 1.35 : 1)
    const speed = clamp(v + H * (clamp(push, -14, 22) + (cruise - v) * 1.6 + fy * 22), CRUISE * 0.72, CRUISE * 1.6)
    b.vx += H * (sx * turn + ux * b.lift)
    b.vy += H * uy * b.lift
    b.vz += H * (sz * turn + uz * b.lift)
    b.vy = clamp(b.vy, -0.55 * speed, 0.55 * speed)
    const fix = speed / Math.hypot(b.vx, b.vy, b.vz)
    b.vx *= fix
    b.vy *= fix
    b.vz *= fix
    b.px = b.x
    b.py = b.y
    b.x += b.vx * H
    b.y += b.vy * H
    b.z += b.vz * H

    b.change -= H * (b.flapping || fy > -0.12 ? 1 : 2.5) // climbing birds soon flap again
    if (b.change < 0) {
      b.flapping = !b.flapping
      b.change = b.flapping ? 0.35 + 0.5 * r() : 0.9 + 1.6 * r()
    }
    b.beat = b.flapping ? b.beat + H * TAU * 6.5 : 0
  }
  /* Soft push back from the edges of the open sky. */
  const wall = (lo, hi, m) => (v) => 260 * (1 - smooth(lo, lo + m, v) - smooth(hi - m, hi, v))
  const wallX = wall(BOX.x0, BOX.x1, 34),
    wallY = wall(BOX.y0, BOX.y1, 20),
    wallZ = wall(BOX.z0, BOX.z1, 22)

  /* One fixed step of the whole flock. Half the birds look round each time, which gives a natural reaction delay. */
  const tickOnce = () => {
    t += H
    moveRoosts()
    events()
    fillGrid()
    for (let i = tick++ & 1; i < count; i += 2) look(i)
    for (let i = 0; i < count; i++) fly(birds[i], i)
  }
  fillGrid()
  for (let i = 0; i < count; i++) look(i)
  for (let i = 0; i < flown; i++) tickOnce() // until it flies as one

  return {
    birds,
    /* Where bird b is seen right now, from depth `z`. Near birds spread out and ride higher over the `shore`; far ones draw
       together, low over the hills. */
    seen: (b, shore, z) => {
      const k = spare / H,
        near = Math.min(1.3, 70 / (z + 56)),
        spread = near ** 0.7,
        x0 = sun ? Math.min(sun.x + 24, 285) : 240
      return {
        x: x0 + (b.px + (b.x - b.px) * k - x0) * spread,
        y: shore - (shore - b.py - (b.y - b.py) * k) * near ** 0.42,
      }
    },
    /* Advance by dt seconds. Steps are a fixed size, so the same seed always flies the same way. */
    step: (dt) => {
      spare = Math.min(spare + dt, 0.3)
      while (spare >= H - 1e-9) {
        spare -= H
        tickOnce()
      }
    },
  }
}
