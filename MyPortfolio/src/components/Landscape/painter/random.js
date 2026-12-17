/* Random numbers and smooth noise that always come out the same for the same seed. */

/* Text or number -> repeatable random numbers. Give each part its own stream: rng(seed, 'trees').
   skip(n) passes over the next n numbers at once. */
export const hash = (text) => {
  let h = 2166136261
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return h >>> 0
}

export const rng = (seed, part = '') => {
  let a = hash(`${seed}/${part}`)
  const r = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  r.skip = (n) => {
    a = (a + Math.imul(0x6d2b79f5, n)) | 0
  }
  return r
}

/* Seeded smooth value noise in 3D, 0..1, and its fractal sum. */
export const noise = (seed) => {
  const r = rng(seed, 'noise'),
    v = new Float32Array(4096).map(() => r()),
    p = new Uint16Array(8192),
    s = (t) => t * t * (3 - 2 * t)
  for (let i = 0; i < 4096; i++) p[i] = i
  for (let i = 4095; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  p.copyWithin(4096, 0, 4096)
  const at = (x, y, z) => v[p[(p[(p[x & 4095] + y) & 4095] + z) & 4095]],
    mix = (a, b, t) => a + (b - a) * t
  const n = (x, y = 0, z = 0) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z),
      u = s(x - i),
      w = s(y - j),
      q = s(z - k)
    const near = mix(mix(at(i, j, k), at(i + 1, j, k), u), mix(at(i, j + 1, k), at(i + 1, j + 1, k), u), w)
    if (!q) return near // most callers stay on a whole z, which needs only half the work
    return mix(
      near,
      mix(mix(at(i, j, k + 1), at(i + 1, j, k + 1), u), mix(at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1), u), w),
      q,
    )
  }
  return {
    n,
    fbm: (x, y = 0, z = 0, oct = 5) => {
      let a = 0.5,
        t = 0
      while (oct--) {
        t += a * n(x, y, z)
        x = x * 2.03 + 7.1
        y = y * 2.03 + 3.7
        z = z * 2.03 + 1.3
        a *= 0.5
      }
      return t
    },
  }
}

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/* Ordered dither, -0.5..0.5. */
export const bayer = (x, y) => (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5
