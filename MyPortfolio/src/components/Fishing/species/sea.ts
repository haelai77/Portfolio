/** Fish of the sea. */

import type { Point, Species } from '../fish'

type Fin = Species['fins'][number]

/** The row of tiny fins that mackerel and tuna have in front of the tail, leaning back from each [x, y] on the body. */
const finlets = (at: Point[], size: number, web: string[]): Fin[] =>
  at.map(([x, y]) => {
    const out = Math.sign(y) * size
    return { base: [[x, y], [x + size * 0.7, y * 0.94]], tips: [[x + size * 0.9, y + out], [x + size * 1.3, y + out * 0.6]], rays: 1, web, flap: 0.1 }
  })

/** One loose, banded lionfish spine from a point on the body to its tip. */
const spine = ([x, y]: Point, [tx, ty]: Point, more: { pair?: boolean; near?: boolean; late?: number } = {}): Fin => ({
  base: [[x, y], [x + 0.022, y]], tips: [[tx, ty], [tx + 0.03, ty + 0.012]], rays: 1, spots: true, flap: 0.12, ...more,
})

const cod: Species = {
  name: 'Atlantic cod',
  latin: 'Gadus morhua',
  cm: [40, 130], most: 200, place: 'Cold North Atlantic', status: 'Vulnerable', sea: true, home: [3, 58],
  range: [[3, 58, 7], [-19, 65, 6], [15, 69, 7], [38, 72, 8], [-52, 48, 8], [-67, 42, 5]],
  about: 'The whisker on its chin helps it find food on the sea bed. A big female can lay up to 15 million eggs, and big cod will happily eat young cod.',
  source: 'https://www.fishbase.se/summary/Gadus-morhua.html', odds: [2, 3], fight: 0.5,
  px: 164, reach: 1.15, sit: 0.49, pace: 3.6, paddle: 2.8, sway: 0.07,
  top: [[0, -0.002], [0.01, -0.024], [0.06, -0.058], [0.15, -0.1], [0.27, -0.135], [0.42, -0.132], [0.6, -0.1], [0.78, -0.058], [0.92, -0.032], [1, -0.034]],
  bottom: [[0, 0.02], [0.02, 0.046], [0.07, 0.074], [0.17, 0.118], [0.3, 0.15], [0.44, 0.142], [0.6, 0.1], [0.78, 0.056], [0.92, 0.032], [1, 0.034]],
  head: 0.265, eye: [0.105, -0.03],
  mouth: [[0.012, 0.034], [0.055, 0.042], [0.1, 0.056]],
  back: ['#3f3d1e', '#6f7428', '#a8a034', '#d8c552', '#f2e6ae', '#fdf6dc', '#e2d3c2'],
  bands: [-0.82, -0.5, -0.1, 0.25, 0.5, 0.88], under: '#c9a98f',
  web: ['#6e5426', '#b98a3c', '#e2b964'], cheek: ['#e8d27c', '#c08a3e'], lip: '#fdf6dc', iris: '#f4d35e', pupil: '#231c2c',
  marks: (s, t, n, x, y) => {
    const line = -0.5 + 0.52 / (1 + Math.exp(-(s - 0.47) * 16))
    if (s > 0.28 && Math.abs(t - line) < 0.075) return '#fdf6dc'
    return t < 0.3 && s > 0.06 && n.fbm(x / 3.4, y / 2.8, 41, 2) > 0.525 ? (t < -0.3 ? '#5d4423' : '#a2622c') : null
  },
  fins: [
    { on: 'back', from: 0.27, to: 0.41, tips: [[0.335, -0.262], [0.375, -0.258], [0.42, -0.205], [0.435, -0.15]], rays: 6 },
    { on: 'back', from: 0.45, to: 0.65, tips: [[0.5, -0.222], [0.55, -0.212], [0.63, -0.155], [0.675, -0.105]], rays: 8 },
    { on: 'back', from: 0.69, to: 0.86, tips: [[0.73, -0.155], [0.78, -0.145], [0.84, -0.105], [0.885, -0.062]], rays: 7 },
    { on: 'belly', from: 0.5, to: 0.67, tips: [[0.545, 0.21], [0.59, 0.2], [0.65, 0.145], [0.69, 0.1]], rays: 7 },
    { on: 'belly', from: 0.7, to: 0.86, tips: [[0.735, 0.145], [0.78, 0.135], [0.84, 0.1], [0.885, 0.06]], rays: 7 },
    { base: [[0.985, -0.032], [0.985, 0.032]], tips: [[1.125, -0.105], [1.145, -0.05], [1.14, 0], [1.145, 0.05], [1.125, 0.105]], rays: 9 },
    { base: [[0.066, 0.07], [0.072, 0.072]], tips: [[0.092, 0.145], [0.098, 0.146]], rays: 1, web: ['#b98a3c', '#e2b964', '#e2b964'], flap: 0.3 },
    { on: 'belly', pair: true, near: true, from: 0.235, to: 0.265, tips: [[0.285, 0.225], [0.315, 0.215], [0.325, 0.18]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.285, 0.02], [0.285, 0.065]], tips: [[0.405, 0.015], [0.43, 0.05], [0.385, 0.085]], rays: 4, flap: 0.32 },
  ],
}

const mackerel: Species = {
  name: 'Atlantic mackerel',
  latin: 'Scomber scombrus',
  cm: [22, 45], most: 60, place: 'North Atlantic and Mediterranean', status: 'Not at risk', sea: true, home: [-7, 50],
  range: [[-6, 52, 8], [3, 61, 7], [-8, 40, 5], [8, 40, 6], [-64, 42, 7], [-72, 37, 4]],
  about: 'To eat plankton, a tight shoal swims along with every mouth wide open, like a row of tiny nets. Unlike its closest relatives, it has no swim bladder to help it float.',
  source: 'https://www.fishbase.se/summary/Scomber-scombrus.html', odds: [3, 1], fight: 0.45,
  px: 170, reach: 1.16, pace: 7, paddle: 3.6, sway: 0.065,
  top: [[0, 0.004], [0.01, -0.012], [0.07, -0.036], [0.17, -0.064], [0.32, -0.084], [0.5, -0.082], [0.68, -0.058], [0.84, -0.026], [0.95, -0.012], [1, -0.016]],
  bottom: [[0, 0.01], [0.015, 0.024], [0.07, 0.044], [0.17, 0.07], [0.32, 0.092], [0.5, 0.088], [0.68, 0.06], [0.84, 0.026], [0.95, 0.012], [1, 0.016]],
  head: 0.215, eye: [0.085, -0.008],
  mouth: [[0.002, 0.008], [0.035, 0.018], [0.07, 0.032]],
  back: ['#0f3d4a', '#118a80', '#2cc09a', '#8fe6c0', '#f4f6e6', '#fbe3dc', '#f2b8c6'],
  bands: [-0.94, -0.5, -0.18, -0.06, 0.4, 0.8], under: '#d98fae',
  web: ['#1c5a66', '#6cb8b0', '#cfe8d4'], cheek: ['#f7e7c8', '#8fd8c0'], lip: '#fdf6e6', iris: '#f2cf5c', pupil: '#10293a',
  marks: (s, t, n) => {
    const wave = s * 21 + Math.sin(t * 5.5) * 0.22 + (n.n(s * 9, t * 2, 7) - 0.5) * 0.5
    return s > 0.17 && t < 0.02 && wave - Math.floor(wave) < 0.46 ? '#0f3d4a' : null
  },
  fins: [
    { on: 'back', from: 0.29, to: 0.43, tips: [[0.315, -0.19], [0.35, -0.175], [0.4, -0.125], [0.445, -0.09]], rays: 7, spiny: 0.3 },
    { on: 'back', from: 0.59, to: 0.69, tips: [[0.625, -0.128], [0.65, -0.112], [0.69, -0.08], [0.715, -0.062]], rays: 5 },
    { on: 'belly', from: 0.6, to: 0.7, tips: [[0.635, 0.135], [0.66, 0.117], [0.7, 0.082], [0.725, 0.062]], rays: 5 },
    ...finlets([[0.73, -0.044], [0.775, -0.036], [0.82, -0.028], [0.865, -0.021], [0.74, 0.044], [0.785, 0.036], [0.83, 0.028], [0.875, 0.021]], 0.026, ['#1c5a66', '#2cc09a', '#2cc09a']),
    { base: [[0.98, -0.016], [0.98, 0.016]], tips: [[1.13, -0.135], [1.15, -0.112], [1.055, 0], [1.15, 0.112], [1.13, 0.135]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.29, to: 0.31, tips: [[0.345, 0.135], [0.365, 0.125], [0.36, 0.1]], rays: 2, late: 1 },
    { pair: true, near: true, base: [[0.22, -0.01], [0.22, 0.02]], tips: [[0.31, -0.005], [0.325, 0.015], [0.29, 0.035]], rays: 3, flap: 0.3 },
  ],
}

const tuna: Species = {
  name: 'Atlantic bluefin tuna',
  latin: 'Thunnus thynnus',
  cm: [100, 290], most: 458, place: 'Atlantic and Mediterranean', status: 'Not at risk', sea: true, home: [-30, 42],
  range: [[-30, 42, 14], [-60, 38, 10], [-12, 52, 8], [-90, 26, 5], [6, 39, 6], [18, 36, 5]],
  about: 'It keeps its muscles warmer than the sea around it, which helps it swim fast. It may roam right across the Atlantic, then go back to breed in the part of the sea where it hatched.',
  source: 'https://www.fishbase.se/summary/Thunnus-thynnus.html', odds: [0.5, 0.3], fight: 1,
  px: 154, reach: 1.15, pace: 5, paddle: 2.4, sway: 0.05,
  top: [[0, 0], [0.01, -0.022], [0.07, -0.064], [0.17, -0.118], [0.31, -0.16], [0.46, -0.162], [0.64, -0.116], [0.8, -0.055], [0.93, -0.018], [1, -0.018]],
  bottom: [[0, 0.012], [0.015, 0.036], [0.07, 0.076], [0.17, 0.128], [0.31, 0.168], [0.46, 0.166], [0.64, 0.118], [0.8, 0.054], [0.93, 0.018], [1, 0.018]],
  head: 0.27, eye: [0.1, -0.016],
  mouth: [[0.002, 0.012], [0.045, 0.022], [0.09, 0.044]],
  back: ['#101c52', '#1b3a94', '#2f6fd0', '#8ab8ee', '#dbe6f2', '#f6f1ea', '#b9b6e0'],
  bands: [-0.7, -0.28, -0.08, 0.1, 0.45, 0.82], under: '#8d8fd0',
  web: ['#1b2f7a', '#3f6cc0', '#7fa4e0'], cheek: ['#b7cdf0', '#6f9ee0'], lip: '#e8eef6', iris: '#e8f0f4', pupil: '#0c1236',
  marks: (s, t, _n, x, y) => (t > 0.3 && t < 0.85 && s > 0.36 && s < 0.82 && (x + Math.floor(y / 2)) % 7 < 1 ? '#a9bce8' : null),
  fins: [
    { on: 'back', from: 0.29, to: 0.49, tips: [[0.315, -0.268], [0.36, -0.258], [0.42, -0.205], [0.5, -0.168]], rays: 8, spiny: 0.25 },
    { on: 'back', from: 0.51, to: 0.6, tips: [[0.672, -0.318], [0.684, -0.312], [0.618, -0.2], [0.63, -0.122]], rays: 3, web: ['#c9772e', '#f2a03c', '#ffc84a'] },
    { on: 'belly', from: 0.54, to: 0.63, tips: [[0.69, 0.315], [0.71, 0.312], [0.665, 0.2], [0.66, 0.12]], rays: 3, web: ['#b9862e', '#f2b53c', '#ffe07a'] },
    ...finlets([[0.67, -0.104], [0.715, -0.087], [0.76, -0.069], [0.805, -0.051], [0.85, -0.036], [0.69, 0.099], [0.735, 0.08], [0.78, 0.061], [0.825, 0.044], [0.865, 0.032]], 0.034, ['#f2b53c', '#ffd84a', '#ffe98a']),
    { base: [[0.975, -0.018], [0.975, 0.018]], tips: [[1.125, -0.252], [1.145, -0.246], [1.075, -0.06], [1.068, 0], [1.075, 0.06], [1.145, 0.246], [1.125, 0.252]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.3, to: 0.33, tips: [[0.38, 0.24], [0.4, 0.225], [0.385, 0.185]], rays: 2, late: 1 },
    { pair: true, near: true, base: [[0.28, 0.005], [0.285, 0.05]], tips: [[0.45, 0.045], [0.455, 0.06], [0.36, 0.075]], rays: 3, flap: 0.22 },
  ],
}

const bass: Species = {
  name: 'European seabass',
  latin: 'Dicentrarchus labrax',
  cm: [30, 75], most: 103, place: 'Coasts of Europe and the Mediterranean', status: 'Near threatened', sea: true, home: [-5, 49.5],
  range: [[-5, 50, 6], [4, 55, 5], [-9, 40, 5], [4, 40, 6], [18, 38, 6], [32, 43, 4]],
  about: 'It likes shallow water and river mouths, and sometimes swims right up into fresh water. It can live for 30 years.',
  source: 'https://www.fishbase.se/summary/Dicentrarchus-labrax.html', odds: [2, 3], fight: 0.65,
  px: 162, reach: 1.18, sit: 0.52, pace: 4.6, paddle: 3, sway: 0.065,
  top: [[0, 0.006], [0.01, -0.014], [0.06, -0.042], [0.15, -0.086], [0.28, -0.126], [0.42, -0.134], [0.6, -0.11], [0.78, -0.066], [0.91, -0.045], [1, -0.05]],
  bottom: [[-0.012, 0.014], [0, 0.034], [0.06, 0.06], [0.16, 0.094], [0.3, 0.126], [0.46, 0.126], [0.62, 0.104], [0.78, 0.062], [0.91, 0.044], [1, 0.05]],
  head: 0.275, eye: [0.105, -0.026],
  mouth: [[-0.008, 0.012], [0.04, 0.02], [0.085, 0.04]],
  back: ['#2d2f5c', '#50568f', '#8089c2', '#b6bfe2', '#e3e6ee', '#fbf8ea', '#f3dfa8'], scale: 5,
  bands: [-0.84, -0.55, -0.2, 0.15, 0.5, 0.84], under: '#c9ae86',
  web: ['#50568f', '#8f95cc', '#c9c6ea'], cheek: ['#f6eccb', '#b9b4dc'], lip: '#fbf8ea', iris: '#f6cf4f', pupil: '#1c1a3c',
  marks: (s, t) => {
    if (Math.hypot((s - 0.226) * 2.4, (t + 0.36) * 0.36) < 0.06) return '#2d2f5c'
    return s > 0.29 && Math.abs(t + 0.24 - s * 0.16) < 0.045 ? '#50568f' : null
  },
  fins: [
    { on: 'back', from: 0.3, to: 0.52, tips: [[0.315, -0.195], [0.36, -0.262], [0.42, -0.258], [0.49, -0.205], [0.545, -0.14]], rays: 8, spiny: 0.45 },
    { on: 'back', from: 0.56, to: 0.75, tips: [[0.6, -0.228], [0.65, -0.212], [0.72, -0.152], [0.785, -0.098]], rays: 8 },
    { on: 'belly', from: 0.6, to: 0.74, tips: [[0.645, 0.2], [0.69, 0.185], [0.74, 0.135], [0.78, 0.085]], rays: 6 },
    { base: [[0.985, -0.048], [0.985, 0.048]], tips: [[1.16, -0.15], [1.175, -0.1], [1.11, 0], [1.175, 0.1], [1.16, 0.15]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.31, to: 0.35, tips: [[0.395, 0.2], [0.425, 0.188], [0.425, 0.15]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.29, 0.025], [0.29, 0.06]], tips: [[0.4, 0.01], [0.425, 0.04], [0.385, 0.075]], rays: 4, web: ['#8d7a6a', '#f0d58c', '#fbf0c4'], flap: 0.32 },
  ],
}

const mahi: Species = {
  name: 'Mahi-mahi',
  latin: 'Coryphaena hippurus',
  cm: [55, 140], most: 210, place: 'Warm seas around the world', status: 'Not at risk', sea: true, home: [-150, 18],
  range: [[-150, 10, 24], [-55, 22, 20], [-25, 5, 14], [75, 2, 18], [150, 12, 22], [165, -18, 14]],
  about: 'It also goes by the name dolphinfish, though it is a fish through and through. It can breed at about five months old and seldom lives past four years.',
  source: 'https://www.fishbase.se/summary/Coryphaena-hippurus.html', odds: [2, 0.5], fight: 0.85,
  px: 162, reach: 1.22, sit: 0.5, pace: 5, paddle: 3.2, sway: 0.085,
  top: [[0, 0.04], [0.004, -0.04], [0.018, -0.105], [0.06, -0.15], [0.14, -0.168], [0.3, -0.156], [0.5, -0.12], [0.7, -0.078], [0.88, -0.038], [1, -0.026]],
  bottom: [[0, 0.056], [0.012, 0.078], [0.05, 0.098], [0.14, 0.118], [0.3, 0.126], [0.5, 0.108], [0.7, 0.074], [0.88, 0.036], [1, 0.026]],
  head: 0.2, eye: [0.085, 0.004],
  mouth: [[0.002, 0.048], [0.04, 0.05], [0.08, 0.062]],
  back: ['#0b4f6c', '#0d93a0', '#2fc47c', '#a4dc4a', '#ffe23e', '#fff08a', '#ffc94a'],
  bands: [-0.82, -0.55, -0.25, 0.05, 0.5, 0.85], under: '#e8963a',
  web: ['#133f9c', '#1f7fe0', '#4fc3f0'], cheek: ['#ffe23e', '#35c79a'], lip: '#fff3b0', iris: '#ffffff', pupil: '#0c2440',
  marks: (s, t, n, x, y) => {
    const row = Math.floor(y / 4),
      u = (x + (row & 1) * 4 + Math.floor(n.n(row, x / 8, 3) * 3)) % 8
    return s > 0.06 && t > -0.5 && t < 0.75 && u < 2 && y % 4 < 2 && n.n(x / 5, y / 4, 23) > 0.38 ? '#1578d8' : null
  },
  fins: [
    { on: 'back', from: 0.1, to: 0.9, tips: [[0.15, -0.262], [0.22, -0.292], [0.34, -0.278], [0.5, -0.222], [0.68, -0.16], [0.83, -0.112], [0.925, -0.068]], rays: 24 },
    { on: 'belly', from: 0.52, to: 0.9, tips: [[0.555, 0.165], [0.6, 0.155], [0.74, 0.112], [0.86, 0.076], [0.92, 0.056]], rays: 12, web: ['#c9952a', '#ffd23e', '#a4dc4a'] },
    { base: [[0.985, -0.026], [0.985, 0.026]], tips: [[1.185, -0.205], [1.205, -0.185], [1.075, 0], [1.205, 0.185], [1.185, 0.205]], rays: 10, web: ['#c98a1e', '#ffd23e', '#fff08a'] },
    { on: 'belly', pair: true, near: true, from: 0.2, to: 0.225, tips: [[0.31, 0.2], [0.325, 0.185], [0.28, 0.14]], rays: 2, late: 1 },
    { pair: true, near: true, base: [[0.21, 0.02], [0.215, 0.05]], tips: [[0.325, 0.045], [0.33, 0.062], [0.26, 0.085]], rays: 3, web: ['#1f7fe0', '#4fc3f0', '#fff08a'], flap: 0.3 },
  ],
}

const ORANGE = ['#e2561c', '#ff8a2a', '#ffb04a']
const BLACK = ['#1c1226', '#2a1a36', '#1c1226']

const clownfish: Species = {
  name: 'Clownfish',
  latin: 'Amphiprion ocellaris',
  cm: [6, 11], most: 11, place: 'Reefs from Thailand to Japan', status: 'Not at risk', sea: true, home: [120, 10],
  range: [[97, 9, 5], [108, 3, 8], [121, 10, 8], [124, -4, 8], [123, -15, 5], [125, 25, 4]],
  about: 'Every one starts life as a male, and the biggest in the group turns into the female. They live among the stinging arms of sea anemones.',
  source: 'https://www.fishbase.se/summary/Amphiprion-ocellaris.html', odds: [2, 0.5], fight: 0.08,
  px: 134, reach: 1.22, sit: 0.5, pace: 5.5, paddle: 4.6, sway: 0.08,
  top: [[0, 0], [0.012, -0.045], [0.07, -0.125], [0.17, -0.2], [0.31, -0.245], [0.48, -0.24], [0.66, -0.185], [0.82, -0.108], [0.92, -0.082], [1, -0.086]],
  bottom: [[0, 0.03], [0.02, 0.075], [0.08, 0.14], [0.19, 0.202], [0.34, 0.24], [0.5, 0.232], [0.67, 0.18], [0.82, 0.106], [0.92, 0.082], [1, 0.086]],
  head: 0.2, eye: [0.11, -0.05],
  mouth: [[0.004, 0.024], [0.035, 0.034], [0.065, 0.03]],
  back: ['#8f2410', '#d8441a', '#f9661e', '#ff8526', '#ffa33c', '#ffc163'],
  bands: [-0.97, -0.6, -0.05, 0.5, 0.84], under: '#d8441a',
  web: ORANGE, cheek: ['#ff8526', '#ffa33c'], lip: '#ffc163', iris: '#ffb638', pupil: '#1c1226',
  marks: (s, t) => {
    const stripe = (mid: number, half: number) => {
      const d = Math.abs(s - mid) - half
      return d < 0 ? (t > 0.72 ? '#cfe0f2' : '#ffffff') : d < 0.022 ? '#1c1226' : null
    }
    return stripe(0.278 - t * t * 0.045, 0.045) ?? stripe(0.565 - Math.max(0, 1 - Math.abs(t + 0.05) * 1.9) * 0.065, 0.05 + Math.max(0, 1 - Math.abs(t + 0.05) * 1.9) * 0.05) ?? stripe(0.915, 0.03)
  },
  fins: [
    { on: 'back', from: 0.28, to: 0.82, tips: [[0.3, -0.31], [0.38, -0.355], [0.47, -0.335], [0.55, -0.305], [0.63, -0.335], [0.74, -0.33], [0.83, -0.255], [0.85, -0.14]], rays: 14, web: BLACK },
    { on: 'back', from: 0.29, to: 0.8, tips: [[0.315, -0.285], [0.385, -0.323], [0.47, -0.305], [0.55, -0.277], [0.63, -0.303], [0.72, -0.298], [0.795, -0.235], [0.82, -0.14]], rays: 14, web: ORANGE },
    { on: 'belly', from: 0.57, to: 0.81, tips: [[0.63, 0.31], [0.71, 0.33], [0.8, 0.265], [0.84, 0.14]], rays: 7, web: BLACK },
    { on: 'belly', from: 0.58, to: 0.79, tips: [[0.64, 0.28], [0.705, 0.297], [0.775, 0.245], [0.81, 0.14]], rays: 7, web: ORANGE },
    { base: [[0.985, -0.08], [0.985, 0.08]], tips: [[1.1, -0.165], [1.18, -0.12], [1.215, 0], [1.18, 0.12], [1.1, 0.165]], rays: 9, web: BLACK },
    { base: [[0.985, -0.075], [0.985, 0.075]], tips: [[1.09, -0.135], [1.152, -0.1], [1.18, 0], [1.152, 0.1], [1.09, 0.135]], rays: 9, web: ORANGE },
    { on: 'belly', pair: true, near: true, from: 0.33, to: 0.39, tips: [[0.4, 0.365], [0.46, 0.365], [0.49, 0.28]], rays: 4, web: ['#e2561c', '#ff8a2a', '#1c1226'], late: 1 },
    { pair: true, near: true, base: [[0.36, 0.015], [0.36, 0.09]], tips: [[0.46, -0.055], [0.535, 0], [0.54, 0.09], [0.46, 0.15]], rays: 6, web: BLACK, flap: 0.36 },
    { near: true, pair: true, base: [[0.36, 0.02], [0.36, 0.085]], tips: [[0.45, -0.03], [0.505, 0.01], [0.508, 0.08], [0.45, 0.122]], rays: 6, web: ORANGE, flap: 0.36 },
  ],
}

const tang: Species = {
  name: 'Blue tang',
  latin: 'Paracanthurus hepatus',
  cm: [12, 28], most: 31, place: 'Indian and Pacific reefs', status: 'Not at risk', sea: true, home: [150, -16],
  range: [[43, -12, 7], [57, -19, 4], [120, 5, 12], [148, -13, 9], [165, -15, 8], [135, 25, 6]],
  about: 'When something scares them, young ones hide by wedging themselves in among the branches of coral. There is a sharp spine on each side of the tail.',
  source: 'https://www.fishbase.se/summary/Paracanthurus-hepatus.html', odds: [1, 0.3], fight: 0.25,
  px: 150, reach: 1.2, sit: 0.5, pace: 4.4, paddle: 4.4, sway: 0.05,
  top: [[0, 0.03], [0.012, 0], [0.06, -0.07], [0.13, -0.145], [0.25, -0.212], [0.42, -0.24], [0.6, -0.222], [0.78, -0.15], [0.92, -0.062], [1, -0.05]],
  bottom: [[0, 0.045], [0.015, 0.068], [0.06, 0.1], [0.14, 0.152], [0.27, 0.205], [0.43, 0.23], [0.6, 0.212], [0.78, 0.142], [0.92, 0.06], [1, 0.05]],
  head: 0.225, eye: [0.13, -0.052],
  mouth: [[0.002, 0.038], [0.025, 0.046], [0.04, 0.042]],
  back: ['#14123c', '#1c3fd0', '#1f62f2', '#2f86ff', '#58b0ff', '#8a8cff'],
  bands: [-0.95, -0.55, 0.15, 0.6, 0.88], under: '#5a4ae0',
  web: ['#1a2fb0', '#2f6cf6', '#58b0ff'], cheek: ['#2f86ff', '#58b0ff'], lip: '#8ac8ff', iris: '#58b0ff', pupil: '#0c0a24',
  marks: (s, t) => {
    if (s > 0.84 && Math.abs(t) < (s - 0.84) * 8) return s > 0.97 ? '#ffd21e' : '#ffe23a'
    const eyeband = s > 0.12 && t < -0.6 + Math.max(0, 0.22 - s) * 4,
      arm = Math.hypot(Math.min(0, s - 0.5) / 0.16, (t + 0.22) / 0.58) < 1,
      hole = Math.hypot((s - 0.535) / 0.15, (t + 0.2) / 0.27) < 1
    return t > -0.88 && (eyeband || arm) && !hole ? '#14123c' : null
  },
  fins: [
    { on: 'back', from: 0.2, to: 0.88, tips: [[0.22, -0.25], [0.32, -0.298], [0.46, -0.31], [0.62, -0.295], [0.78, -0.235], [0.89, -0.165], [0.905, -0.1]], rays: 20, web: BLACK },
    { on: 'back', from: 0.2, to: 0.87, tips: [[0.23, -0.23], [0.32, -0.276], [0.46, -0.288], [0.62, -0.272], [0.77, -0.214], [0.865, -0.15], [0.89, -0.095]], rays: 20 },
    { on: 'belly', from: 0.4, to: 0.88, tips: [[0.43, 0.282], [0.52, 0.296], [0.64, 0.28], [0.78, 0.222], [0.885, 0.155], [0.9, 0.09]], rays: 15, web: BLACK },
    { on: 'belly', from: 0.4, to: 0.87, tips: [[0.43, 0.26], [0.52, 0.275], [0.64, 0.258], [0.77, 0.202], [0.86, 0.14], [0.885, 0.085]], rays: 15 },
    { base: [[0.985, -0.048], [0.985, 0.048]], tips: [[1.17, -0.19], [1.19, -0.16], [1.14, 0], [1.19, 0.16], [1.17, 0.19]], rays: 9, web: BLACK },
    { base: [[0.98, -0.04], [0.98, 0.04]], tips: [[1.145, -0.135], [1.155, -0.11], [1.135, 0], [1.155, 0.11], [1.145, 0.135]], rays: 8, web: ['#ffc31a', '#ffe23a', '#fff28a'] },
    { on: 'belly', pair: true, near: true, from: 0.28, to: 0.31, tips: [[0.36, 0.295], [0.385, 0.28], [0.37, 0.235]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.245, 0.0], [0.245, 0.06]], tips: [[0.35, -0.065], [0.385, -0.02], [0.375, 0.045], [0.32, 0.085]], rays: 5, web: ['#1c3fd0', '#ffe23a', '#ffc31a'], flap: 0.42 },
  ],
}

const lionfish: Species = {
  name: 'Red lionfish',
  latin: 'Pterois volitans',
  cm: [16, 38], most: 46, place: 'Reefs of the western Pacific', status: 'Not at risk', sea: true, home: [155, -18],
  range: [[120, -15, 7], [125, 8, 9], [132, 29, 5], [150, -18, 9], [165, -20, 6], [-160, -18, 13]],
  about: 'It spreads its fins wide to herd small fish into a corner, then swallows them in one gulp. The spines on its back are venomous.',
  source: 'https://www.fishbase.se/summary/Pterois-volitans.html', odds: [0.5, 2], fight: 0.3,
  px: 127, reach: 1.24, sit: 0.57, pace: 2.6, paddle: 2, sway: 0.04,
  top: [[0, 0.004], [0.012, -0.03], [0.07, -0.07], [0.15, -0.125], [0.27, -0.16], [0.43, -0.158], [0.62, -0.122], [0.8, -0.076], [0.92, -0.056], [1, -0.056]],
  bottom: [[-0.012, 0.016], [0, 0.044], [0.06, 0.084], [0.16, 0.128], [0.3, 0.152], [0.46, 0.145], [0.63, 0.114], [0.8, 0.072], [0.92, 0.054], [1, 0.056]],
  head: 0.3, eye: [0.14, -0.055],
  mouth: [[-0.008, 0.014], [0.04, 0.036], [0.085, 0.06]],
  back: ['#5a1220', '#fbe6cf', '#fff4e2', '#fff4e2', '#ffe3cc', '#f8c4ae'],
  bands: [-0.97, -0.5, 0.2, 0.6, 0.88], under: '#d8664a', spot: '#b3202a',
  web: ['#b3202a', '#fff0da', '#ffd0b0'], cheek: ['#fff4e2', '#e2603e'], lip: '#ffd9c0', iris: '#ffb84a', pupil: '#1c0a18',
  marks: (s, t, n) => {
    const lean = s < 0.3 ? s + t * 0.05 : s - t * 0.02,
      wave = lean * 15.5 + (n.n(s * 6, t * 2, 5) - 0.5) * 0.55,
      f = wave - Math.floor(wave)
    return f < (s < 0.3 ? 0.42 : 0.52) ? (Math.floor(wave) % 2 ? '#b3202a' : '#7a1424') : f > 0.72 && f < 0.82 ? '#ee7a52' : null
  },
  fins: [
    ...([[0.2, -0.13, 0.17, -0.39], [0.245, -0.145, 0.245, -0.45], [0.29, -0.15, 0.32, -0.475], [0.335, -0.152, 0.395, -0.47], [0.38, -0.152, 0.465, -0.445], [0.425, -0.15, 0.53, -0.405], [0.47, -0.142, 0.585, -0.355], [0.515, -0.134, 0.625, -0.3]] as const).map(
      ([x, y, tx, ty], i) => spine([x, y], [tx, ty], { late: i * 0.35 }),
    ),
    { on: 'back', from: 0.6, to: 0.84, tips: [[0.69, -0.275], [0.77, -0.285], [0.86, -0.21], [0.89, -0.11]], rays: 7, spots: true },
    { on: 'belly', from: 0.62, to: 0.82, tips: [[0.7, 0.265], [0.77, 0.275], [0.85, 0.205], [0.87, 0.11]], rays: 6, spots: true },
    { base: [[0.985, -0.052], [0.985, 0.052]], tips: [[1.13, -0.145], [1.2, -0.09], [1.225, 0], [1.2, 0.09], [1.13, 0.145]], rays: 9, spots: true },
    { base: [[0.11, -0.095], [0.13, -0.105]], tips: [[0.085, -0.185], [0.11, -0.195]], rays: 1, web: ['#b3202a', '#7a1424', '#ee7a52'], flap: 0.2 },
    { base: [[0.035, 0.06], [0.055, 0.075]], tips: [[0.015, 0.135], [0.04, 0.142]], rays: 1, web: ['#b3202a', '#ee7a52', '#ffd0b0'], flap: 0.2 },
    { on: 'belly', pair: true, near: true, from: 0.3, to: 0.36, tips: [[0.34, 0.33], [0.41, 0.345], [0.47, 0.27]], rays: 4, spiny: 0.3, spots: true, late: 1 },
    { pair: true, near: true, base: [[0.31, 0.0], [0.31, 0.09]], tips: [[0.49, -0.12], [0.63, -0.07], [0.7, 0.03], [0.69, 0.15], [0.61, 0.25], [0.47, 0.31]], rays: 8, spiny: 0.55, web: ['#7a1424', '#fff0da', '#ffd0b0'], flap: 0.22 },
  ],
}

const swordfish: Species = {
  name: 'Swordfish',
  latin: 'Xiphias gladius',
  cm: [140, 320], most: 455, place: 'Open oceans around the world', status: 'Near threatened', sea: true, home: [-40, 33],
  range: [[-45, 30, 20], [-15, -20, 18], [75, -15, 18], [160, 25, 20], [-135, 15, 22], [170, -25, 14]],
  about: 'It can warm its own eyes and brain, which helps it see when it hunts in cold, dark water. Grown-up swordfish have no scales.',
  source: 'https://www.fishbase.se/summary/Xiphias-gladius.html', odds: [0.3, 1], fight: 1,
  px: 174, reach: 1.135, sit: 0.54, pace: 4.6, paddle: 2.2, sway: 0.06,
  top: [[0, 0.004], [0.11, -0.002], [0.22, -0.009], [0.3, -0.026], [0.37, -0.066], [0.46, -0.1], [0.57, -0.104], [0.72, -0.076], [0.88, -0.03], [1, -0.016]],
  bottom: [[0, 0.009], [0.11, 0.013], [0.22, 0.02], [0.3, 0.036], [0.37, 0.07], [0.46, 0.098], [0.57, 0.104], [0.72, 0.078], [0.88, 0.032], [1, 0.016]],
  head: 0.465, eye: [0.352, -0.012],
  mouth: [[0.268, 0.024], [0.31, 0.028], [0.36, 0.04]],
  back: ['#3a1650', '#6a2b86', '#9a4fae', '#cf8fc4', '#f3cfcf', '#fdeedd', '#f0b9a8'],
  bands: [-0.62, -0.25, 0.05, 0.3, 0.6, 0.88], under: '#c67a90',
  web: ['#4a1d66', '#8a3f9e', '#c77cc0'], cheek: ['#e6a8c8', '#b26cba'], lip: '#fbe0d6', iris: '#8fe0ee', pupil: '#1c0c34',
  marks: (s, t) => (s < 0.27 ? (t < 0 ? '#6a2b86' : '#cf8fc4') : null),
  fins: [
    { on: 'back', from: 0.43, to: 0.56, tips: [[0.56, -0.3], [0.592, -0.297], [0.57, -0.21], [0.585, -0.15], [0.625, -0.096]], rays: 5 },
    { on: 'back', from: 0.89, to: 0.92, tips: [[0.93, -0.062], [0.945, -0.058], [0.945, -0.036]], rays: 1 },
    { on: 'belly', from: 0.69, to: 0.78, tips: [[0.795, 0.205], [0.81, 0.2], [0.78, 0.13], [0.81, 0.058]], rays: 3 },
    { on: 'belly', from: 0.89, to: 0.92, tips: [[0.93, 0.062], [0.945, 0.058], [0.945, 0.036]], rays: 1 },
    { base: [[0.98, -0.018], [0.98, 0.018]], tips: [[1.095, -0.245], [1.115, -0.24], [1.055, -0.06], [1.045, 0], [1.055, 0.06], [1.115, 0.24], [1.095, 0.245]], rays: 9, flap: 0.12 },
    { pair: true, near: true, base: [[0.475, 0.055], [0.5, 0.075]], tips: [[0.59, 0.215], [0.605, 0.21], [0.55, 0.1]], rays: 3, flap: 0.22 },
  ],
}

const sunfish: Species = {
  name: 'Ocean sunfish',
  latin: 'Mola mola',
  cm: [90, 250], most: 333, place: 'Warm and mild seas worldwide', status: 'Vulnerable', sea: true, home: [-20, 38],
  range: [[-30, 38, 18], [-15, -25, 18], [-130, 32, 14], [150, 32, 14], [80, -15, 18], [165, -35, 10]],
  about: 'It has no proper tail, just a frilly flap. It often lies on its side at the surface, and one female can carry as many as 300 million eggs.',
  source: 'https://www.fishbase.se/summary/Mola-mola.html', odds: [0.5, 0.3], fight: 0.7,
  px: 87, reach: 1.1, sit: 0.5, pace: 1.6, paddle: 1.7, sway: 0.02,
  top: [[0, -0.02], [0.008, -0.085], [0.06, -0.19], [0.17, -0.285], [0.33, -0.36], [0.52, -0.385], [0.7, -0.37], [0.85, -0.325], [0.95, -0.27]],
  bottom: [[0, 0.02], [0.012, 0.085], [0.06, 0.18], [0.17, 0.28], [0.33, 0.36], [0.52, 0.385], [0.7, 0.37], [0.85, 0.325], [0.95, 0.27]],
  end: 0.95, head: 2, eye: [0.2, -0.07],
  mouth: [[-0.005, 0.005], [0.025, 0.012], [0.05, 0.005]],
  back: ['#16485c', '#2f7f90', '#68b0b0', '#acd8c8', '#e2eedd', '#fdeedd', '#f2bfb0'],
  bands: [-0.86, -0.6, -0.25, 0.2, 0.6, 0.86], under: '#c98d8f',
  web: ['#1d566a', '#3f93a0', '#8fcabf'], cheek: ['#acd8c8', '#f6f6e6'], lip: '#fdeedd', iris: '#f6c95a', pupil: '#0f2636',
  marks: (_s, t, n, x, y) => (t > -0.8 && t < 0.5 && n.fbm(x / 3, y / 2.8, 13, 2) > 0.55 ? (t < -0.1 ? '#d6efe0' : '#8cc6bd') : null),
  fins: [
    { on: 'back', from: 0.66, to: 0.9, tips: [[0.82, -0.565], [0.86, -0.575], [0.91, -0.46], [0.94, -0.3]], rays: 5 },
    { on: 'belly', from: 0.66, to: 0.9, tips: [[0.82, 0.565], [0.86, 0.575], [0.91, 0.46], [0.94, 0.3]], rays: 5 },
    { base: [[0.92, -0.27], [0.92, 0.27]], tips: [[0.985, -0.28], [1.07, -0.17], [1.1, 0], [1.07, 0.17], [0.985, 0.28]], rays: 7, spiny: 0.2, flap: 0.1 },
    { pair: true, near: true, base: [[0.4, -0.03], [0.4, 0.05]], tips: [[0.5, -0.085], [0.57, -0.02], [0.53, 0.06]], rays: 4, flap: 0.4 },
  ],
}

export const sea: Species[] = [cod, mackerel, tuna, bass, mahi, clownfish, tang, lionfish, swordfish, sunfish]
