/** Fish of British and European rivers and lakes. */

import type { Species } from '../fish'

type Noise = Parameters<NonNullable<Species['marks']>>[2]

/** Scatters spots about `w` by `h` pixels apart. Returns how far this pixel is from the middle of its spot, and the spot's
 *  own lucky number, 0 to 1. */
const speckle = (n: Noise, x: number, y: number, w: number, h: number, salt: number) => {
  const row = Math.floor(y / h),
    u = x / w + (row & 1) * 0.5,
    col = Math.floor(u),
    luck = (k: number) => n.n(col * 7.3 + 0.5, row * 5.7 + 0.5, salt + k),
    dx = (u - col - 0.5 - (luck(1) - 0.5) * 0.5) * w,
    dy = (y / h - row - 0.5 - (luck(2) - 0.5) * 0.5) * h
  return [Math.hypot(dx, dy), luck(3)]
}

const trout: Species = {
  name: 'Brown trout',
  latin: 'Salmo trutta',
  cm: [20, 75], most: 140, place: 'Rivers and lakes across Europe', status: 'Not at risk', home: [-4, 56.8], range: [[-4, 54, 5], [-19, 65, 3], [4, 47, 6], [14, 62, 8], [24, 54, 8], [42, 62, 8]],
  about: 'Some spend their whole life in one stream, while others from the same river swim off to sea and come back silver. Those are called sea trout, but they are the same fish.',
  source: 'https://www.fishbase.se/summary/Salmo-trutta.html', odds: [3, 2], fight: 0.45,
  px: 160, reach: 1.18, pace: 5, paddle: 3.2, sway: 0.07,
  top: [[0, -0.01], [0.012, -0.03], [0.05, -0.056], [0.1, -0.082], [0.2, -0.118], [0.3, -0.134], [0.45, -0.14], [0.6, -0.136], [0.7, -0.124], [0.8, -0.104], [0.9, -0.09], [1, -0.078]],
  bottom: [[0, 0.008], [0.012, 0.024], [0.05, 0.04], [0.1, 0.052], [0.2, 0.078], [0.3, 0.094], [0.45, 0.108], [0.6, 0.11], [0.7, 0.104], [0.8, 0.088], [0.9, 0.07], [1, 0.062]],
  head: 0.23, eye: [0.12, -0.036],
  mouth: [[0, 0.004], [0.05, 0.012], [0.1, 0.022], [0.145, 0.036]],
  back: ['#4a3420', '#7d5a26', '#b5852f', '#e2b144', '#f7d774', '#fdeeb4', '#f0b987'],
  bands: [-0.85, -0.62, -0.25, 0.2, 0.55, 0.85], under: '#d99a5e',
  web: ['#7d5a26', '#d89a3c', '#f2c260'], cheek: ['#f7d774', '#c98a34'], lip: '#fdeeb4', iris: '#f7d774', pupil: '#22160f',
  marks: (s, t, n, x, y) => {
    const [d, luck] = speckle(n, x, y, 9, 7, 40)
    if (t > 0.5 || (s < 0.2 && t > -0.3) || s < 0.1) return null
    if (d < 1.6) return luck > 0.52 && t > -0.5 ? '#d8352a' : '#2e1d18'
    return d < 2.7 && t > -0.6 && s > 0.2 ? '#fdeeb4' : null
  },
  fins: [
    { on: 'back', from: 0.5, to: 0.68, tips: [[0.53, -0.23], [0.58, -0.238], [0.65, -0.21], [0.7, -0.17], [0.71, -0.14]], rays: 7, spots: true },
    { on: 'back', from: 0.87, to: 0.92, tips: [[0.9, -0.12], [0.94, -0.122], [0.95, -0.095]], rays: 2, web: ['#b5852f', '#e2503a', '#e2503a'] },
    { on: 'belly', from: 0.83, to: 0.92, tips: [[0.87, 0.13], [0.925, 0.134], [0.96, 0.1]], rays: 5 },
    { base: [[0.985, -0.076], [0.985, 0.06]], tips: [[1.08, -0.14], [1.165, -0.165], [1.19, -0.1], [1.18, -0.03], [1.175, -0.008], [1.18, 0.02], [1.19, 0.09], [1.165, 0.15], [1.08, 0.12]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.6, to: 0.65, tips: [[0.65, 0.158], [0.705, 0.155], [0.74, 0.122]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.235, 0.062], [0.24, 0.088]], tips: [[0.36, 0.122], [0.385, 0.14], [0.32, 0.145]], rays: 4, flap: 0.3 },
  ],
  spot: '#5a3420',
}

const salmon: Species = {
  name: 'Atlantic salmon',
  latin: 'Salmo salar',
  cm: [55, 115], most: 150, place: 'North Atlantic and its rivers', status: 'Near threatened', home: [-4.2, 57.5], range: [[-4, 56, 4], [-19, 65, 3], [14, 64, 7], [-66, 48, 6], [-64, 57, 4], [-4, 46, 4]],
  about: 'After years at sea, most find their way back to the very river where they hatched. They stop eating once they are in it and live off their fat until they have spawned.',
  source: 'https://www.fishbase.se/summary/Salmo-salar.html', odds: [1, 1], fight: 0.85,
  px: 170, reach: 1.17, pace: 5.2, paddle: 3.2, sway: 0.08,
  top: [[0, -0.004], [0.012, -0.024], [0.05, -0.046], [0.1, -0.063], [0.2, -0.088], [0.3, -0.102], [0.45, -0.112], [0.6, -0.108], [0.7, -0.099], [0.8, -0.088], [0.9, -0.072], [1, -0.054]],
  bottom: [[0, 0.004], [0.012, 0.016], [0.05, 0.028], [0.1, 0.042], [0.2, 0.066], [0.3, 0.084], [0.45, 0.096], [0.6, 0.092], [0.7, 0.082], [0.8, 0.068], [0.9, 0.05], [1, 0.036]],
  head: 0.19, eye: [0.078, -0.036],
  mouth: [[0, 0], [0.04, 0.006], [0.08, 0.014], [0.11, 0.024]],
  back: ['#233a6e', '#3f66a8', '#7fa6d6', '#c4daf0', '#f3f4fa', '#fbdcdc', '#f2a9b4'],
  bands: [-0.8, -0.52, -0.28, 0.12, 0.5, 0.8], under: '#d58aa4',
  web: ['#233a6e', '#4a6cac', '#86a6d4'], cheek: ['#f7b9bd', '#fbdcdc'], lip: '#f3f4fa', iris: '#f4cf5c', pupil: '#17183a',
  marks: (s, t, n, x, y) => {
    const [d, luck] = speckle(n, x, y, 9, 6, 60)
    return d < 1.5 && luck > 0.3 && t < 0 && s > 0.05 ? '#14224c' : null
  },
  fins: [
    { on: 'back', from: 0.44, to: 0.58, tips: [[0.47, -0.215], [0.51, -0.215], [0.57, -0.165], [0.62, -0.118]], rays: 6 },
    { on: 'back', from: 0.84, to: 0.88, tips: [[0.875, -0.1], [0.9, -0.098], [0.905, -0.078]], rays: 2 },
    { on: 'belly', from: 0.79, to: 0.87, tips: [[0.82, 0.142], [0.855, 0.134], [0.9, 0.075]], rays: 5 },
    { base: [[0.985, -0.054], [0.985, 0.036]], tips: [[1.16, -0.13], [1.14, -0.08], [1.12, -0.03], [1.11, -0.01], [1.12, 0.01], [1.14, 0.06], [1.16, 0.115]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.55, to: 0.585, tips: [[0.6, 0.148], [0.635, 0.138], [0.645, 0.105]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.2, 0.04], [0.205, 0.06]], tips: [[0.33, 0.06], [0.34, 0.076], [0.29, 0.085]], rays: 3, flap: 0.3 },
  ],
}

const pike: Species = {
  name: 'Northern pike',
  latin: 'Esox lucius',
  cm: [45, 115], most: 150, place: 'Europe, northern Asia and North America', status: 'Not at risk', home: [18, 59], range: [[0, 52, 3], [20, 55, 13], [55, 60, 14], [95, 62, 14], [-105, 57, 14], [-82, 48, 9]],
  about: 'It hangs dead still in the weeds, then shoots out at its prey. It leaves its droppings well away from where it hunts, because other fish can smell danger in them.',
  source: 'https://www.fishbase.se/summary/Esox-lucius.html', odds: [2, 1], fight: 0.75,
  px: 174, reach: 1.13, pace: 3.2, paddle: 3, sway: 0.07,
  top: [[0, -0.004], [0.01, -0.012], [0.08, -0.02], [0.16, -0.032], [0.24, -0.048], [0.32, -0.06], [0.45, -0.07], [0.6, -0.074], [0.72, -0.075], [0.82, -0.068], [0.92, -0.047], [1, -0.035]],
  bottom: [[-0.008, 0.008], [-0.004, 0.02], [0.06, 0.03], [0.16, 0.044], [0.25, 0.056], [0.35, 0.066], [0.5, 0.074], [0.62, 0.075], [0.72, 0.07], [0.82, 0.056], [0.92, 0.038], [1, 0.03]],
  head: 0.3, eye: [0.17, -0.016],
  mouth: [[-0.006, 0.006], [0.06, 0.01], [0.12, 0.016], [0.16, 0.03]],
  back: ['#1f4028', '#346b34', '#5c9438', '#90b844', '#d6d76a', '#faf3c0'],
  bands: [-0.78, -0.4, 0.15, 0.55, 0.78], under: '#d8c070',
  web: ['#7a3a24', '#e0793a', '#f5b45c'], cheek: ['#90b844', '#d6d76a'], lip: '#faf3c0', iris: '#f7d24a', pupil: '#12241a', spot: '#6a3024',
  marks: (s, t, n, x, y) => {
    if (s < 0.27) return Math.abs(y - 1 - (x - 20) * 0.1) < 1 && s > 0.17 ? '#1f4028' : null
    const row = Math.floor(y / 4),
      u = x / 10 + (row & 1) * 0.5 + n.n(row * 3.1, x / 25, 70) * 1.2,
      long = 0.24 + n.n(Math.floor(u) * 4.3, row * 3.7, 71) * 0.4
    return u - Math.floor(u) < long && Math.abs(y / 4 - row - 0.4) < 0.3 && t > -0.72 && t < 0.6 ? '#f3ea8c' : null
  },
  fins: [
    { on: 'back', from: 0.81, to: 0.96, tips: [[0.86, -0.11], [0.92, -0.128], [0.975, -0.132], [0.985, -0.095], [0.975, -0.055]], rays: 7, spots: true },
    { on: 'belly', from: 0.8, to: 0.92, tips: [[0.84, 0.1], [0.89, 0.118], [0.94, 0.118], [0.95, 0.09], [0.94, 0.05]], rays: 6, spots: true },
    { base: [[0.985, -0.033], [0.985, 0.028]], tips: [[1.1, -0.075], [1.17, -0.09], [1.12, -0.035], [1.095, 0], [1.12, 0.038], [1.16, 0.095], [1.1, 0.09]], rays: 8, spots: true },
    { on: 'belly', pair: true, near: true, from: 0.57, to: 0.61, tips: [[0.63, 0.13], [0.67, 0.13], [0.67, 0.1]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.3, 0.05], [0.305, 0.064]], tips: [[0.38, 0.1], [0.4, 0.12], [0.35, 0.12]], rays: 3, flap: 0.34 },
  ],
}

const perch: Species = {
  name: 'European perch',
  latin: 'Perca fluviatilis',
  cm: [12, 45], most: 60, place: 'Lakes and rivers of Europe and Siberia', status: 'Not at risk', home: [10, 54], range: [[-1, 52, 3], [8, 50, 7], [24, 58, 11], [50, 57, 12], [80, 60, 12], [125, 65, 12]],
  about: 'The female lays her eggs in one long white ribbon, up to a metre long, and drapes it over weeds and sunken branches. The back fin is full of sharp spines.',
  source: 'https://www.fishbase.se/summary/Perca-fluviatilis.html', odds: [3, 0.5], fight: 0.3,
  px: 148, reach: 1.2, sit: 0.54, pace: 4.8, paddle: 3.2, sway: 0.06,
  top: [[0, -0.02], [0.012, -0.034], [0.05, -0.058], [0.1, -0.088], [0.2, -0.14], [0.3, -0.174], [0.4, -0.188], [0.5, -0.184], [0.6, -0.168], [0.7, -0.142], [0.8, -0.11], [0.9, -0.08], [1, -0.063]],
  bottom: [[0, -0.008], [0.012, 0.008], [0.05, 0.024], [0.1, 0.04], [0.2, 0.068], [0.3, 0.086], [0.4, 0.094], [0.5, 0.092], [0.6, 0.082], [0.7, 0.066], [0.8, 0.048], [0.9, 0.034], [1, 0.026]],
  head: 0.3, eye: [0.11, -0.034],
  mouth: [[0, -0.008], [0.04, 0.0], [0.085, 0.012]],
  back: ['#24462f', '#44763a', '#83a83c', '#c3cc4c', '#eee27c', '#fdf6cf'],
  bands: [-0.8, -0.5, -0.1, 0.38, 0.7], under: '#eec48a',
  web: ['#8e2a22', '#e8452c', '#ff8a42'], cheek: ['#eee27c', '#83a83c'], lip: '#fdf6cf', iris: '#f79a34', pupil: '#14251c',
  marks: (s, t, n) => {
    if (s < 0.28) return null
    const u = (s - 0.26) / 0.125 + (n.n(t * 2.5, 2, 80) - 0.5) * 0.4,
      k = Math.floor(u),
      wide = 0.23 - (t + 0.2) * 0.17,
      fork = t < -0.35 ? Math.abs(Math.abs(u - k - 0.5) - (-t - 0.35) * 0.35) < 0.15 : Math.abs(u - k - 0.5) < wide
    return k < 6 && t < (k % 2 ? 0.35 : 0.62) && fork ? '#1f3b2c' : null
  },
  fins: [
    { on: 'back', from: 0.28, to: 0.64, tips: [[0.295, -0.295], [0.35, -0.33], [0.44, -0.33], [0.52, -0.31], [0.6, -0.26], [0.65, -0.2]], rays: 10, spiny: 0.36, web: ['#44763a', '#9fae58', '#dfd98a'] },
    { on: 'back', from: 0.56, to: 0.62, tips: [[0.58, -0.275], [0.62, -0.25], [0.645, -0.21]], rays: 2, web: ['#1b2430', '#1b2430', '#1b2430'], flap: 0.1 },
    { on: 'back', from: 0.67, to: 0.84, tips: [[0.7, -0.235], [0.76, -0.24], [0.83, -0.19], [0.87, -0.12]], rays: 7, web: ['#83a83c', '#c3cc4c', '#eee27c'] },
    { on: 'belly', from: 0.68, to: 0.8, tips: [[0.72, 0.148], [0.77, 0.146], [0.81, 0.105], [0.83, 0.058]], rays: 5 },
    { base: [[0.985, -0.061], [0.985, 0.024]], tips: [[1.1, -0.115], [1.2, -0.14], [1.19, -0.085], [1.13, -0.02], [1.19, 0.04], [1.2, 0.1], [1.1, 0.075]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.33, to: 0.38, tips: [[0.39, 0.165], [0.45, 0.166], [0.47, 0.125]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.3, 0.025], [0.3, 0.06]], tips: [[0.4, 0.02], [0.44, 0.05], [0.4, 0.09]], rays: 4, web: ['#c98a2e', '#f7b84a', '#fbe08a'], flap: 0.34 },
  ],
}

const carp: Species = {
  name: 'Common carp',
  latin: 'Cyprinus carpio',
  cm: [35, 95], most: 129, place: 'Black, Caspian and Aral Sea basins', status: 'Not at risk', home: [28, 44.5], range: [[22, 45.5, 5], [33, 48, 5], [47, 48, 5], [48, 38, 4], [62, 44, 5]],
  about: 'Its mouth has no teeth, but there are big flat ones in its throat for crushing snails. People have since put it in lakes and rivers all over the world.',
  source: 'https://www.fishbase.se/summary/Cyprinus-carpio.html', odds: [2, 3], fight: 0.75,
  px: 150, reach: 1.2, sit: 0.53, pace: 3, paddle: 2.6, sway: 0.055,
  top: [[0, 0.012], [0.012, -0.01], [0.05, -0.037], [0.1, -0.08], [0.15, -0.115], [0.2, -0.142], [0.3, -0.176], [0.4, -0.19], [0.5, -0.196], [0.6, -0.188], [0.7, -0.174], [0.8, -0.142], [0.9, -0.106], [1, -0.07]],
  bottom: [[0, 0.02], [0.012, 0.038], [0.05, 0.06], [0.1, 0.086], [0.2, 0.11], [0.3, 0.138], [0.4, 0.158], [0.5, 0.162], [0.6, 0.152], [0.7, 0.134], [0.8, 0.106], [0.9, 0.082], [1, 0.062]],
  head: 0.235, eye: [0.076, -0.02],
  mouth: [[0, 0.018], [0.018, 0.03], [0.036, 0.044]],
  back: ['#5e2f1c', '#9a5a1e', '#d08e28', '#f0b43a', '#fdd566', '#fdeeb0'],
  bands: [-0.8, -0.5, -0.1, 0.4, 0.75], under: '#e0985a',
  web: ['#7c3222', '#cf5a2c', '#f5944a'], cheek: ['#fdd566', '#d08e28'], lip: '#fdd9a0', iris: '#fdd566', pupil: '#2a160e',
  marks: (s, t, _n, x, y) => {
    // Big scales in staggered rows, each with a dark back edge and a bright middle.
    if (s < 0.285 || Math.abs(t) > 0.86) return null
    const row = Math.floor(y / 5),
      v = y - row * 5 - 2,
      u = (((x + (row & 1) * 4 + (v * v) / 2) % 8) + 8) % 8
    if (u < 1) return t < -0.35 ? '#5e2f1c' : t < 0.35 ? '#9a5a1e' : '#d08e28'
    return u >= 4 && u < 6 && Math.abs(v) < 1 ? (t < -0.35 ? '#d08e28' : t < 0.35 ? '#fdd566' : '#fff6cf') : null
  },
  fins: [
    { on: 'back', from: 0.5, to: 0.9, tips: [[0.55, -0.245], [0.575, -0.265], [0.6, -0.225], [0.7, -0.218], [0.8, -0.2], [0.87, -0.17], [0.91, -0.13]], rays: 14 },
    { on: 'belly', from: 0.82, to: 0.88, tips: [[0.86, 0.17], [0.9, 0.205], [0.93, 0.13]], rays: 5 },
    { base: [[0.985, -0.068], [0.985, 0.06]], tips: [[1.14, -0.125], [1.25, -0.145], [1.245, -0.105], [1.19, -0.06], [1.12, -0.02], [1.105, 0], [1.12, 0.024], [1.18, 0.075], [1.235, 0.14], [1.225, 0.175], [1.13, 0.135]], rays: 11 },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.55, tips: [[0.56, 0.24], [0.6, 0.245], [0.61, 0.2]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.25, 0.08], [0.255, 0.115]], tips: [[0.38, 0.12], [0.43, 0.15], [0.37, 0.165]], rays: 5, flap: 0.3 },
    { near: true, base: [[0.02, 0.034], [0.024, 0.034]], tips: [[0.008, 0.085], [0.012, 0.086]], rays: 1, web: ['#f5944a', '#f5944a', '#f5944a'], flap: 0.04 },
  ],
}

const tench: Species = {
  name: 'Tench',
  latin: 'Tinca tinca',
  cm: [22, 58], most: 84, place: 'Ponds and slow rivers of Europe', status: 'Not at risk', home: [20, 52], range: [[0, 52, 3], [8, 48, 7], [22, 50, 9], [42, 52, 10], [68, 55, 9], [-4, 40, 4]],
  about: 'It is covered in thick slime, and people once believed sick fish rubbed against it to get better. That is how it came to be called the doctor fish.',
  source: 'https://www.fishbase.se/summary/Tinca-tinca.html', odds: [1.5, 2.5], fight: 0.5,
  px: 152, reach: 1.22, pace: 2.8, paddle: 2.4, sway: 0.06,
  top: [[0, -0.005], [0.02, -0.03], [0.05, -0.06], [0.11, -0.1], [0.2, -0.145], [0.32, -0.178], [0.45, -0.196], [0.56, -0.19], [0.66, -0.165], [0.76, -0.135], [0.86, -0.112], [0.94, -0.1], [1, -0.098]],
  bottom: [[0, 0.012], [0.02, 0.035], [0.06, 0.06], [0.14, 0.095], [0.25, 0.13], [0.38, 0.152], [0.5, 0.155], [0.6, 0.148], [0.7, 0.128], [0.8, 0.105], [0.9, 0.085], [1, 0.078]],
  head: 0.23, eye: [0.1, -0.03],
  mouth: [[0, 0.008], [0.025, 0.016], [0.045, 0.022]],
  back: ['#173a30', '#22574a', '#347a52', '#5f9a48', '#a9b442', '#ecc553'],
  bands: [-0.72, -0.35, 0.1, 0.48, 0.78], under: '#d99a3c',
  web: ['#173a30', '#2b5f52', '#4b8466'], cheek: ['#a9b442', '#5f9a48'], lip: '#f0a860', iris: '#f2402c', pupil: '#0f1f1c',
  marks: (s, t, _n, x, y) => (s > 0.26 && t > -0.7 && t < 0.7 && (x + (y & 2)) % 4 === 0 && y % 2 === 0 ? '#8fb85a' : null),
  fins: [
    { on: 'back', from: 0.55, to: 0.65, tips: [[0.6, -0.24], [0.67, -0.285], [0.73, -0.3], [0.76, -0.275], [0.745, -0.235], [0.69, -0.2]], rays: 8 },
    { on: 'belly', from: 0.76, to: 0.84, tips: [[0.8, 0.2], [0.85, 0.235], [0.9, 0.24], [0.925, 0.21], [0.9, 0.16]], rays: 6 },
    { base: [[0.985, -0.096], [0.985, 0.076]], tips: [[1.06, -0.15], [1.14, -0.17], [1.2, -0.165], [1.21, -0.1], [1.19, -0.02], [1.2, 0.06], [1.21, 0.13], [1.17, 0.19], [1.1, 0.185], [1.04, 0.14]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.55, tips: [[0.53, 0.22], [0.58, 0.255], [0.63, 0.265], [0.67, 0.25], [0.665, 0.21]], rays: 5, late: 1 },
    { pair: true, near: true, base: [[0.25, 0.08], [0.255, 0.11]], tips: [[0.33, 0.085], [0.42, 0.1], [0.43, 0.13], [0.38, 0.15], [0.3, 0.14]], rays: 5, flap: 0.32 },
    { near: true, base: [[0.04, 0.02], [0.046, 0.022]], tips: [[0.05, 0.06], [0.056, 0.06]], rays: 1, web: ['#ecc553', '#ecc553', '#ecc553'] },
  ],
}

const roach: Species = {
  name: 'Roach',
  latin: 'Rutilus rutilus',
  cm: [10, 35], most: 50, place: 'Lakes and rivers of Europe and Siberia', status: 'Not at risk', home: [4, 51], range: [[-1, 52, 3], [8, 49, 6], [24, 56, 10], [48, 56, 11], [75, 60, 11], [108, 61, 10]],
  about: 'Big groups go back to the same spot to spawn each year, splashing about and leaping out of the water. One female can lay up to 100,000 eggs.',
  source: 'https://www.fishbase.se/summary/Rutilus-rutilus.html', odds: [3, 1.5], fight: 0.15,
  px: 138, reach: 1.23, sit: 0.51, pace: 5.6, paddle: 3.8, sway: 0.07,
  top: [[0, -0.006], [0.012, -0.026], [0.05, -0.048], [0.1, -0.072], [0.2, -0.118], [0.3, -0.148], [0.4, -0.162], [0.5, -0.163], [0.6, -0.15], [0.7, -0.122], [0.8, -0.088], [0.9, -0.06], [1, -0.048]],
  bottom: [[0, 0.006], [0.012, 0.018], [0.05, 0.032], [0.1, 0.052], [0.2, 0.088], [0.3, 0.118], [0.4, 0.132], [0.5, 0.134], [0.6, 0.124], [0.7, 0.1], [0.8, 0.068], [0.9, 0.042], [1, 0.03]],
  head: 0.185, eye: [0.072, -0.01],
  mouth: [[0, 0.002], [0.018, 0.008], [0.032, 0.016]],
  back: ['#1c4a5a', '#2f7f86', '#78bdb8', '#c2e6dc', '#f2faee', '#fdf3dc', '#f6d3c0'], scale: 6,
  bands: [-0.82, -0.6, -0.32, 0.1, 0.5, 0.8], under: '#c9b0c4',
  web: ['#a02430', '#ee3f34', '#ff7d4e'], cheek: ['#fdf3dc', '#c2e6dc'], lip: '#fdf3dc', iris: '#f23a28', pupil: '#14262e',
  fins: [
    { on: 'back', from: 0.5, to: 0.62, tips: [[0.53, -0.265], [0.57, -0.27], [0.63, -0.205], [0.67, -0.155]], rays: 6, web: ['#7a3440', '#b5484a', '#e2785c'] },
    { on: 'belly', from: 0.74, to: 0.84, tips: [[0.78, 0.15], [0.83, 0.155], [0.87, 0.1], [0.89, 0.055]], rays: 6 },
    { base: [[0.985, -0.048], [0.985, 0.03]], tips: [[1.12, -0.135], [1.2, -0.152], [1.185, -0.09], [1.125, -0.022], [1.112, -0.006], [1.125, 0.012], [1.185, 0.08], [1.2, 0.142], [1.12, 0.125]], rays: 10, web: ['#7a3440', '#b5484a', '#e2785c'] },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.55, tips: [[0.555, 0.2], [0.595, 0.192], [0.61, 0.148]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.2, 0.06], [0.205, 0.085]], tips: [[0.33, 0.09], [0.37, 0.105], [0.32, 0.12]], rays: 4, flap: 0.3 },
  ],
}

const eel: Species = {
  name: 'European eel',
  latin: 'Anguilla anguilla',
  cm: [35, 95], most: 133, place: 'Rivers and coasts of Europe', status: 'Critically endangered', home: [-2.9, 51.3], range: [[-4, 54, 5], [4, 47, 7], [16, 57, 8], [-4, 38, 6], [14, 42, 6], [24, 39, 5]],
  about: 'When it is ready to breed, it swims thousands of kilometres across the Atlantic to the Sargasso Sea. Nobody has ever seen it spawn in the wild.',
  source: 'https://www.fishbase.se/summary/Anguilla-anguilla.html', odds: [0.3, 0.5], fight: 0.5,
  px: 186, reach: 1.04, pace: 3.6, paddle: 3, sway: 0.16,
  top: [[0, -0.008], [0.015, -0.017], [0.06, -0.025], [0.12, -0.036], [0.2, -0.07], [0.3, -0.097], [0.4, -0.055], [0.5, 0.005], [0.6, 0.029], [0.7, -0.006], [0.8, -0.061], [0.9, -0.083], [1, -0.045]],
  bottom: [[0, -0.002], [0.015, 0.007], [0.06, 0.027], [0.12, 0.026], [0.2, -0.004], [0.3, -0.033], [0.4, 0.007], [0.5, 0.065], [0.6, 0.085], [0.7, 0.044], [0.8, -0.019], [0.9, -0.051], [1, -0.025]],
  head: 0.14, eye: [0.052, -0.008],
  mouth: [[0, -0.002], [0.03, 0.007], [0.06, 0.016]],
  back: ['#38401c', '#5d6a22', '#8f9430', '#cdb83a', '#f6da5e', '#fdf0a8'],
  bands: [-0.7, -0.3, 0.05, 0.4, 0.75], under: '#e0a848',
  web: ['#5d6a22', '#8f9430', '#cdb83a'], cheek: ['#cdb83a', '#f6da5e'], lip: '#f6da5e', iris: '#f2b23e', pupil: '#1a1d10',
  fins: [
    { on: 'back', from: 0.3, to: 0.99, tips: [[0.34, -0.085], [0.42, -0.053], [0.5, -0.005], [0.58, 0.014], [0.66, -0.002], [0.74, -0.038], [0.82, -0.077], [0.9, -0.098], [0.98, -0.072], [1.035, -0.035]], rays: 26, flap: 0.1 },
    { on: 'belly', from: 0.45, to: 0.99, tips: [[0.48, 0.063], [0.56, 0.087], [0.64, 0.078], [0.72, 0.042], [0.8, -0.009], [0.88, -0.03], [0.98, -0.012], [1.035, -0.035]], rays: 22, web: ['#8f9430', '#cdb83a', '#f6da5e'], flap: 0.1 },
    { pair: true, near: true, base: [[0.148, -0.018], [0.15, 0.003]], tips: [[0.2, -0.017], [0.22, 0.007], [0.195, 0.029]], rays: 3, flap: 0.34 },
  ],
}

const charr: Species = {
  name: 'Arctic charr',
  latin: 'Salvelinus alpinus',
  cm: [20, 70], most: 107, place: 'Cold lakes and coasts of the far north', status: 'Not at risk', home: [18, 68.5], range: [[-4, 57, 2], [-19, 65, 3], [17, 67, 6], [-45, 64, 6], [-85, 67, 14], [100, 72, 12]],
  about: 'No other freshwater fish lives as far north. In Lake Hazen in Arctic Canada it is the only kind of fish there is. Its belly turns bright red when it is time to breed.',
  source: 'https://www.fishbase.se/summary/Salvelinus-alpinus.html', odds: [1, 1], fight: 0.55,
  px: 162, reach: 1.18, pace: 4.8, paddle: 3.2, sway: 0.075,
  top: [[0, -0.004], [0.015, -0.018], [0.05, -0.034], [0.1, -0.058], [0.2, -0.087], [0.3, -0.106], [0.4, -0.115], [0.5, -0.117], [0.6, -0.11], [0.7, -0.096], [0.8, -0.077], [0.9, -0.058], [1, -0.043]],
  bottom: [[0, 0.006], [0.015, 0.018], [0.05, 0.029], [0.1, 0.043], [0.2, 0.067], [0.3, 0.087], [0.4, 0.1], [0.5, 0.11], [0.6, 0.108], [0.7, 0.096], [0.8, 0.077], [0.9, 0.058], [1, 0.038]],
  head: 0.235, eye: [0.095, -0.03],
  mouth: [[0, 0.004], [0.04, 0.01], [0.085, 0.018], [0.12, 0.03]],
  back: ['#153f4c', '#1f6a68', '#3f9a7c', '#f29a4a', '#f4602e', '#dc2f2c'],
  bands: [-0.7, -0.35, -0.02, 0.22, 0.6], under: '#a81f34',
  web: ['#a81f34', '#e8402c', '#f9803e'], cheek: ['#f29a4a', '#3f9a7c'], lip: '#fbc27a', iris: '#f7d45a', pupil: '#0e2630',
  marks: (s, t, n, x, y) => {
    const [d, luck] = speckle(n, x, y, 8, 6, 90)
    return d < 1.35 && luck > 0.3 && s > 0.22 && t > -0.72 && t < 0.4 ? (t < 0 ? '#f9c9b0' : '#fde3b8') : null
  },
  fins: [
    { on: 'back', from: 0.5, to: 0.63, tips: [[0.53, -0.185], [0.57, -0.19], [0.63, -0.155], [0.67, -0.12]], rays: 6, web: ['#153f4c', '#1f6a68', '#5fae8c'] },
    { on: 'back', from: 0.87, to: 0.91, tips: [[0.905, -0.088], [0.93, -0.084], [0.935, -0.06]], rays: 2, web: ['#153f4c', '#1f6a68', '#5fae8c'] },
    { on: 'belly', from: 0.8, to: 0.88, tips: [[0.845, 0.145], [0.878, 0.138], [0.93, 0.08]], rays: 5 },
    { on: 'belly', from: 0.795, to: 0.807, tips: [[0.835, 0.145], [0.85, 0.145]], rays: 1, web: ['#fff8ea', '#fff8ea', '#fff8ea'] },
    { base: [[0.985, -0.042], [0.985, 0.036]], tips: [[1.09, -0.11], [1.17, -0.122], [1.155, -0.075], [1.11, -0.018], [1.1, -0.003], [1.11, 0.014], [1.155, 0.07], [1.17, 0.115], [1.09, 0.1]], rays: 9, web: ['#153f4c', '#2c7a70', '#f4602e'] },
    { on: 'belly', pair: true, near: true, from: 0.55, to: 0.6, tips: [[0.64, 0.155], [0.685, 0.15], [0.71, 0.118]], rays: 3, web: ['#fff8ea', '#e8402c', '#f9803e'], late: 1 },
    { pair: true, near: true, base: [[0.235, 0.06], [0.24, 0.08]], tips: [[0.36, 0.105], [0.385, 0.125], [0.32, 0.13]], rays: 3, flap: 0.3 },
    { pair: true, near: true, base: [[0.235, 0.06], [0.239, 0.064]], tips: [[0.355, 0.103], [0.36, 0.107]], rays: 1, web: ['#fff8ea', '#fff8ea', '#fff8ea'], flap: 0.3 },
  ],
}

const wels: Species = {
  name: 'Wels catfish',
  latin: 'Silurus glanis',
  cm: [80, 220], most: 273, place: 'Big rivers of central and eastern Europe', status: 'Not at risk', home: [19, 46.5], range: [[13, 50, 4], [22, 47, 6], [32, 50, 7], [46, 50, 7], [62, 44, 5], [26, 56, 4]],
  about: 'In the river Tarn in France, some have learnt to lunge up onto the bank and grab pigeons that come down to drink. They caught a bird in about one in four tries.',
  source: 'https://www.fishbase.se/summary/Silurus-glanis.html', odds: [0.5, 2], fight: 1,
  px: 174, reach: 0.99, sit: 0.43, pace: 2.4, paddle: 2.2, sway: 0.12,
  top: [[0, -0.006], [0.012, -0.018], [0.05, -0.037], [0.1, -0.053], [0.15, -0.067], [0.2, -0.079], [0.3, -0.096], [0.4, -0.104], [0.5, -0.108], [0.6, -0.104], [0.7, -0.096], [0.8, -0.085], [0.9, -0.067], [1, -0.043]],
  bottom: [[-0.014, 0.006], [0.004, 0.02], [0.05, 0.029], [0.1, 0.038], [0.15, 0.048], [0.2, 0.056], [0.3, 0.067], [0.4, 0.077], [0.5, 0.066], [0.6, 0.064], [0.7, 0.06], [0.8, 0.052], [0.9, 0.04], [1, 0.028]],
  head: 0.24, eye: [0.086, -0.03],
  mouth: [[-0.012, 0.006], [0.04, 0.012], [0.08, 0.016], [0.11, 0.016]],
  back: ['#2c2240', '#4a3a66', '#75609a', '#a894be', '#e2cfd2', '#faebd8'],
  bands: [-0.55, -0.1, 0.3, 0.55, 0.78], under: '#c99aa8',
  web: ['#2c2240', '#5a4678', '#8a74aa'], cheek: ['#a894be', '#4a3a66'], lip: '#f2c0b4', iris: '#f2c84a', pupil: '#150f22',
  marks: (s, t, n, x, y) => {
    const v = n.fbm(x / 7, y / 4, 95, 2)
    return s > 0.04 && t < 0.5 && v > 0.56 ? '#d9b65c' : s > 0.04 && t < 0.6 && v < 0.36 ? '#2c2240' : null
  },
  fins: [
    { on: 'back', from: 0.32, to: 0.35, tips: [[0.35, -0.13], [0.375, -0.138], [0.38, -0.122]], rays: 3 },
    { on: 'belly', from: 0.43, to: 0.98, tips: [[0.45, 0.104], [0.55, 0.11], [0.65, 0.106], [0.75, 0.096], [0.85, 0.08], [0.95, 0.06], [1, 0.045]], rays: 22 },
    { base: [[0.985, -0.042], [0.985, 0.03]], tips: [[1.03, -0.055], [1.07, -0.04], [1.095, -0.005], [1.095, 0.035], [1.075, 0.065], [1.04, 0.068]], rays: 5 },
    { on: 'belly', pair: true, near: true, from: 0.4, to: 0.42, tips: [[0.43, 0.105], [0.45, 0.112], [0.455, 0.095]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.24, 0.03], [0.245, 0.05]], tips: [[0.32, 0.055], [0.365, 0.08], [0.35, 0.1], [0.29, 0.095]], rays: 5, flap: 0.32 },
    { near: true, base: [[0.03, 0.008], [0.034, 0.012]], tips: [[-0.056, 0.07], [-0.052, 0.074]], rays: 1, web: ['#e2cfd2', '#e2cfd2', '#e2cfd2'], flap: 0 },
    { near: true, base: [[-0.053, 0.066], [-0.049, 0.066]], tips: [[-0.066, 0.25], [-0.062, 0.25]], rays: 1, web: ['#e2cfd2', '#e2cfd2', '#e2cfd2'], flap: 0.03 },
    { base: [[0.05, 0.03], [0.054, 0.03]], tips: [[0.04, 0.135], [0.044, 0.135]], rays: 1, web: ['#e2cfd2', '#e2cfd2', '#e2cfd2'], flap: 0.05 },
    { base: [[0.1, 0.038], [0.104, 0.038]], tips: [[0.12, 0.143], [0.124, 0.143]], rays: 1, web: ['#e2cfd2', '#e2cfd2', '#e2cfd2'], flap: 0.05, late: 1 },
  ],
}

export const europe: Species[] = [trout, salmon, pike, perch, carp, tench, roach, eel, charr, wels]
