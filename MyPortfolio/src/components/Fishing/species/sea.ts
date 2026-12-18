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
  base: [[x, y], [x + 0.022, y]], tips: [[tx, ty], [tx + 0.016, ty + 0.008]], rays: 1, spots: true, flap: 0.12, ...more,
})

const cod: Species = {
  name: 'Atlantic cod',
  latin: 'Gadus morhua',
  cm: [40, 130], most: 200, place: 'Cold North Atlantic', status: 'Vulnerable', sea: true, home: [3, 58],
  range: [[3, 58, 7], [-19, 65, 6], [15, 69, 7], [38, 72, 8], [-52, 48, 8], [-67, 42, 5]],
  about: 'The whisker on its chin helps it find food on the sea bed. A big female can lay up to 15 million eggs, and big cod will happily eat young cod.',
  source: 'https://www.fishbase.se/summary/Gadus-morhua.html', odds: [2, 3], fight: 0.5,
  px: 164, reach: 1.15, sit: 0.49, pace: 3.6, paddle: 2.8, sway: 0.07,
  top: [[0, 0.004], [0.02, -0.016], [0.05, -0.037], [0.1, -0.064], [0.2, -0.092], [0.3, -0.105], [0.42, -0.108], [0.6, -0.087], [0.75, -0.062], [0.9, -0.038], [1, -0.03]],
  bottom: [[0.006, 0.014], [0.05, 0.032], [0.1, 0.054], [0.2, 0.09], [0.3, 0.108], [0.4, 0.112], [0.5, 0.108], [0.62, 0.094], [0.75, 0.068], [0.9, 0.046], [1, 0.036]],
  head: 0.29, eye: [0.13, -0.05],
  mouth: [[0.004, 0.012], [0.06, 0.026], [0.118, 0.04]],
  back: ['#3f3d1e', '#6f7428', '#a8a034', '#d8c552', '#f2e6ae', '#fdf6dc', '#e2d3c2'],
  bands: [-0.82, -0.5, -0.1, 0.25, 0.5, 0.88], under: '#c9a98f',
  web: ['#6e5426', '#b98a3c', '#e2b964'], cheek: ['#e8d27c', '#c08a3e'], lip: '#fdf6dc', iris: '#f4d35e', pupil: '#231c2c',
  marks: (s, t, n, x, y) => {
    const line = -0.5 + 0.52 / (1 + Math.exp(-(s - 0.47) * 16))
    if (s > 0.28 && Math.abs(t - line) < 0.075) return '#fdf6dc'
    return t < 0.3 && s > 0.06 && n.fbm(x / 3.4, y / 2.8, 41, 2) > 0.525 ? (t < -0.3 ? '#5d4423' : '#a2622c') : null
  },
  fins: [
    { on: 'back', from: 0.39, to: 0.55, tips: [[0.44, -0.16], [0.49, -0.19], [0.54, -0.185], [0.565, -0.13]], rays: 6 },
    { on: 'back', from: 0.6, to: 0.79, tips: [[0.65, -0.135], [0.7, -0.145], [0.78, -0.11], [0.81, -0.072]], rays: 8 },
    { on: 'back', from: 0.81, to: 0.93, tips: [[0.85, -0.092], [0.91, -0.104], [0.94, -0.08], [0.955, -0.045]], rays: 7 },
    { on: 'belly', from: 0.47, to: 0.68, tips: [[0.51, 0.138], [0.6, 0.145], [0.68, 0.122], [0.7, 0.088]], rays: 7 },
    { on: 'belly', from: 0.7, to: 0.87, tips: [[0.74, 0.11], [0.82, 0.12], [0.87, 0.1], [0.885, 0.062]], rays: 7 },
    { base: [[0.975, -0.03], [0.975, 0.036]], tips: [[1.1, -0.09], [1.11, -0.05], [1.096, 0.004], [1.11, 0.056], [1.1, 0.096]], rays: 9 },
    { base: [[0.066, 0.05], [0.072, 0.051]], tips: [[0.092, 0.118], [0.098, 0.118]], rays: 1, web: ['#b98a3c', '#e2b964', '#e2b964'], flap: 0.3 },
    { on: 'belly', pair: true, near: true, from: 0.25, to: 0.28, tips: [[0.3, 0.15], [0.35, 0.15], [0.33, 0.125]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.3, 0.0], [0.3, 0.035]], tips: [[0.39, -0.005], [0.42, 0.022], [0.38, 0.05]], rays: 4, flap: 0.32 },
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
  top: [[0, 0.004], [0.01, -0.012], [0.05, -0.034], [0.1, -0.053], [0.2, -0.075], [0.3, -0.087], [0.42, -0.09], [0.52, -0.086], [0.62, -0.072], [0.72, -0.052], [0.82, -0.034], [0.92, -0.018], [1, -0.012]],
  bottom: [[0, 0.01], [0.015, 0.022], [0.05, 0.032], [0.1, 0.05], [0.2, 0.076], [0.3, 0.095], [0.4, 0.1], [0.5, 0.095], [0.6, 0.078], [0.7, 0.054], [0.8, 0.035], [0.9, 0.019], [1, 0.012]],
  head: 0.25, eye: [0.095, -0.01],
  mouth: [[0.002, 0.008], [0.04, 0.02], [0.08, 0.034]],
  back: ['#0f3d4a', '#118a80', '#2cc09a', '#8fe6c0', '#f4f6e6', '#fbe3dc', '#f2b8c6'],
  bands: [-0.94, -0.5, -0.18, -0.06, 0.4, 0.8], under: '#d98fae',
  web: ['#1c5a66', '#6cb8b0', '#cfe8d4'], cheek: ['#f7e7c8', '#8fd8c0'], lip: '#fdf6e6', iris: '#f2cf5c', pupil: '#10293a',
  marks: (s, t, n) => {
    const wave = s * 21 + Math.sin(t * 5.5) * 0.22 + (n.n(s * 9, t * 2, 7) - 0.5) * 0.5
    return s > 0.25 && t < 0.02 && wave - Math.floor(wave) < 0.46 ? '#0f3d4a' : null
  },
  fins: [
    { on: 'back', from: 0.32, to: 0.46, tips: [[0.35, -0.18], [0.37, -0.176], [0.42, -0.126], [0.47, -0.096]], rays: 7, spiny: 0.3 },
    { on: 'back', from: 0.61, to: 0.68, tips: [[0.63, -0.128], [0.65, -0.118], [0.68, -0.08], [0.7, -0.062]], rays: 5 },
    { on: 'belly', from: 0.63, to: 0.7, tips: [[0.65, 0.122], [0.67, 0.11], [0.7, 0.076], [0.72, 0.058]], rays: 5 },
    ...finlets([[0.715, -0.05], [0.755, -0.041], [0.795, -0.033], [0.835, -0.026], [0.875, -0.02], [0.73, 0.05], [0.77, 0.04], [0.81, 0.031], [0.85, 0.024], [0.89, 0.018]], 0.024, ['#1c5a66', '#2cc09a', '#2cc09a']),
    { base: [[0.98, -0.012], [0.98, 0.012]], tips: [[1.12, -0.13], [1.145, -0.124], [1.08, -0.034], [1.05, 0], [1.08, 0.034], [1.145, 0.124], [1.12, 0.13]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.28, to: 0.3, tips: [[0.33, 0.13], [0.35, 0.122], [0.345, 0.1]], rays: 2, late: 1 },
    { pair: true, near: true, base: [[0.255, -0.008], [0.255, 0.018]], tips: [[0.345, -0.006], [0.36, 0.01], [0.325, 0.03]], rays: 3, flap: 0.3 },
  ],
}

const tuna: Species = {
  name: 'Atlantic bluefin tuna',
  latin: 'Thunnus thynnus',
  cm: [100, 290], most: 458, place: 'Atlantic and Mediterranean', status: 'Not at risk', sea: true, home: [-30, 42],
  range: [[-30, 42, 14], [-60, 38, 10], [-12, 52, 8], [-90, 26, 5], [6, 39, 6], [18, 36, 5]],
  about: 'It keeps its muscles warmer than the sea around it, which helps it swim fast. It may roam right across the Atlantic, then go back to breed in the part of the sea where it hatched.',
  source: 'https://www.fishbase.se/summary/Thunnus-thynnus.html', odds: [0.5, 0.3], fight: 1,
  px: 154, reach: 1.13, pace: 5, paddle: 2.4, sway: 0.05,
  top: [[0, 0.004], [0.02, -0.024], [0.05, -0.05], [0.1, -0.083], [0.2, -0.128], [0.3, -0.15], [0.4, -0.158], [0.5, -0.152], [0.6, -0.133], [0.7, -0.1], [0.8, -0.066], [0.9, -0.033], [1, -0.013]],
  bottom: [[0, 0.016], [0.02, 0.042], [0.05, 0.06], [0.1, 0.09], [0.2, 0.128], [0.3, 0.15], [0.4, 0.16], [0.5, 0.155], [0.6, 0.133], [0.7, 0.1], [0.8, 0.066], [0.9, 0.033], [1, 0.013]],
  head: 0.3, eye: [0.12, -0.008],
  mouth: [[0.002, 0.012], [0.05, 0.024], [0.1, 0.04]],
  back: ['#101c52', '#1b3a94', '#2f6fd0', '#8ab8ee', '#dbe6f2', '#f6f1ea', '#b9b6e0'],
  bands: [-0.7, -0.28, -0.08, 0.1, 0.45, 0.82], under: '#8d8fd0',
  web: ['#1b2f7a', '#3f6cc0', '#7fa4e0'], cheek: ['#b7cdf0', '#6f9ee0'], lip: '#e8eef6', iris: '#e8f0f4', pupil: '#0c1236',
  marks: (s, t, _n, x, y) => (t > 0.3 && t < 0.85 && s > 0.36 && s < 0.82 && (x + Math.floor(y / 2)) % 7 < 1 ? '#a9bce8' : null),
  fins: [
    { on: 'back', from: 0.31, to: 0.49, tips: [[0.35, -0.258], [0.37, -0.25], [0.43, -0.19], [0.5, -0.158]], rays: 8, spiny: 0.25 },
    { on: 'back', from: 0.585, to: 0.655, tips: [[0.66, -0.195], [0.708, -0.246], [0.722, -0.252], [0.686, -0.192], [0.668, -0.152], [0.665, -0.13]], rays: 5, web: ['#c9772e', '#f2a03c', '#ffc84a'] },
    { on: 'belly', from: 0.625, to: 0.685, tips: [[0.69, 0.158], [0.742, 0.196], [0.755, 0.2], [0.714, 0.148], [0.7, 0.115], [0.7, 0.096]], rays: 5, web: ['#b9862e', '#f2b53c', '#ffe07a'] },
    ...finlets([[0.7, -0.1], [0.74, -0.087], [0.78, -0.073], [0.82, -0.059], [0.86, -0.046], [0.9, -0.033], [0.72, 0.093], [0.76, 0.08], [0.8, 0.066], [0.84, 0.053], [0.88, 0.04], [0.92, 0.029]], 0.026, ['#f2b53c', '#ffd84a', '#ffe98a']),
    { base: [[0.975, -0.015], [0.975, 0.015]], tips: [[1.13, -0.195], [1.142, -0.19], [1.075, -0.06], [1.045, 0], [1.075, 0.06], [1.142, 0.19], [1.13, 0.195]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.3, to: 0.335, tips: [[0.37, 0.232], [0.385, 0.24], [0.375, 0.19]], rays: 2, late: 1 },
    { pair: true, near: true, base: [[0.3, -0.012], [0.3, 0.022]], tips: [[0.44, -0.032], [0.448, -0.02], [0.37, 0.028]], rays: 3, flap: 0.22 },
  ],
}

const bass: Species = {
  name: 'European seabass',
  latin: 'Dicentrarchus labrax',
  cm: [30, 75], most: 103, place: 'Coasts of Europe and the Mediterranean', status: 'Near threatened', sea: true, home: [-5, 49.5],
  range: [[-5, 50, 6], [4, 55, 5], [-9, 40, 5], [4, 40, 6], [18, 38, 6], [32, 43, 4]],
  about: 'It likes shallow water and river mouths, and sometimes swims right up into fresh water. It can live for 30 years.',
  source: 'https://www.fishbase.se/summary/Dicentrarchus-labrax.html', odds: [2, 3], fight: 0.65,
  px: 162, reach: 1.21, sit: 0.52, pace: 4.6, paddle: 3, sway: 0.065,
  top: [[0, 0.006], [0.02, -0.017], [0.05, -0.037], [0.1, -0.066], [0.2, -0.11], [0.3, -0.138], [0.42, -0.15], [0.55, -0.141], [0.7, -0.112], [0.85, -0.08], [1, -0.058]],
  bottom: [[-0.012, 0.016], [0.01, 0.032], [0.05, 0.046], [0.1, 0.064], [0.2, 0.089], [0.3, 0.102], [0.4, 0.106], [0.5, 0.097], [0.6, 0.08], [0.75, 0.06], [0.9, 0.048], [1, 0.046]],
  head: 0.3, eye: [0.11, -0.016],
  mouth: [[-0.01, 0.012], [0.045, 0.018], [0.09, 0.036]],
  back: ['#2d2f5c', '#50568f', '#8089c2', '#b6bfe2', '#e3e6ee', '#fbf8ea', '#f3dfa8'], scale: 5,
  bands: [-0.84, -0.55, -0.2, 0.15, 0.5, 0.84], under: '#c9ae86',
  web: ['#50568f', '#8f95cc', '#c9c6ea'], cheek: ['#f6eccb', '#b9b4dc'], lip: '#fbf8ea', iris: '#f6cf4f', pupil: '#1c1a3c',
  marks: (s, t) => {
    if (Math.hypot((s - 0.226) * 2.4, (t + 0.36) * 0.36) < 0.06) return '#2d2f5c'
    return s > 0.29 && Math.abs(t + 0.24 - s * 0.16) < 0.045 ? '#50568f' : null
  },
  fins: [
    { on: 'back', from: 0.31, to: 0.5, tips: [[0.325, -0.215], [0.36, -0.252], [0.415, -0.242], [0.475, -0.196], [0.515, -0.148]], rays: 8, spiny: 0.55 },
    { on: 'back', from: 0.55, to: 0.74, tips: [[0.575, -0.206], [0.62, -0.198], [0.7, -0.15], [0.76, -0.11]], rays: 8 },
    { on: 'belly', from: 0.6, to: 0.74, tips: [[0.63, 0.15], [0.67, 0.145], [0.73, 0.104], [0.77, 0.072]], rays: 6 },
    { base: [[0.985, -0.054], [0.985, 0.044]], tips: [[1.19, -0.145], [1.2, -0.11], [1.11, -0.004], [1.2, 0.1], [1.19, 0.135]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.31, to: 0.35, tips: [[0.38, 0.158], [0.41, 0.152], [0.4, 0.122]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.295, 0.02], [0.295, 0.05]], tips: [[0.41, 0.018], [0.42, 0.034], [0.37, 0.064]], rays: 4, web: ['#8d7a6a', '#f0d58c', '#fbf0c4'], flap: 0.32 },
  ],
}

const mahi: Species = {
  name: 'Mahi-mahi',
  latin: 'Coryphaena hippurus',
  cm: [55, 140], most: 210, place: 'Warm seas around the world', status: 'Not at risk', sea: true, home: [-150, 18],
  range: [[-150, 10, 24], [-55, 22, 20], [-25, 5, 14], [75, 2, 18], [150, 12, 22], [165, -18, 14]],
  about: 'It also goes by the name dolphinfish, though it is a fish through and through. It can breed at about five months old and seldom lives past four years.',
  source: 'https://www.fishbase.se/summary/Coryphaena-hippurus.html', odds: [2, 0.5], fight: 0.85,
  px: 162, reach: 1.26, sit: 0.5, pace: 5, paddle: 3.2, sway: 0.085,
  top: [[0, -0.005], [0.004, -0.04], [0.015, -0.1], [0.03, -0.13], [0.06, -0.155], [0.1, -0.17], [0.2, -0.17], [0.3, -0.16], [0.5, -0.135], [0.7, -0.1], [0.85, -0.065], [0.95, -0.035], [1, -0.022]],
  bottom: [[0, 0.015], [0.02, 0.04], [0.05, 0.055], [0.1, 0.07], [0.2, 0.085], [0.4, 0.086], [0.5, 0.08], [0.6, 0.07], [0.7, 0.06], [0.8, 0.045], [0.9, 0.03], [1, 0.022]],
  head: 0.21, eye: [0.086, -0.032],
  mouth: [[0.002, 0.004], [0.04, 0.01], [0.085, 0.014]],
  back: ['#0b4f6c', '#0d93a0', '#2fc47c', '#a4dc4a', '#ffe23e', '#fff08a', '#ffc94a'],
  bands: [-0.82, -0.55, -0.25, 0.05, 0.5, 0.85], under: '#e8963a',
  web: ['#133f9c', '#1f7fe0', '#4fc3f0'], cheek: ['#ffe23e', '#35c79a'], lip: '#fff3b0', iris: '#ffffff', pupil: '#0c2440',
  marks: (s, t, n, x, y) => {
    const row = Math.floor(y / 4),
      u = (x + (row & 1) * 4 + Math.floor(n.n(row, x / 8, 3) * 3)) % 8
    return s > 0.06 && t > -0.5 && t < 0.75 && u < 2 && y % 4 < 2 && n.n(x / 5, y / 4, 23) > 0.38 ? '#1578d8' : null
  },
  fins: [
    { on: 'back', from: 0.1, to: 0.95, tips: [[0.15, -0.205], [0.22, -0.238], [0.35, -0.245], [0.5, -0.21], [0.7, -0.165], [0.8, -0.138], [0.9, -0.093], [0.955, -0.055]], rays: 24 },
    { on: 'belly', from: 0.5, to: 0.93, tips: [[0.56, 0.12], [0.6, 0.125], [0.75, 0.095], [0.88, 0.065], [0.935, 0.042]], rays: 12, web: ['#c9952a', '#ffd23e', '#a4dc4a'] },
    { base: [[0.985, -0.022], [0.985, 0.022]], tips: [[1.13, -0.085], [1.258, -0.152], [1.2, -0.096], [1.065, 0], [1.2, 0.096], [1.258, 0.152], [1.13, 0.085]], rays: 10, web: ['#c98a1e', '#ffd23e', '#fff08a'] },
    { on: 'belly', pair: true, near: true, from: 0.24, to: 0.27, tips: [[0.29, 0.2], [0.31, 0.212], [0.29, 0.13]], rays: 2, late: 1 },
    { pair: true, near: true, base: [[0.22, -0.005], [0.225, 0.025]], tips: [[0.4, -0.035], [0.41, -0.02], [0.3, 0.03]], rays: 3, web: ['#1f7fe0', '#4fc3f0', '#fff08a'], flap: 0.3 },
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
  top: [[0, 0], [0.01, -0.04], [0.05, -0.1], [0.1, -0.142], [0.2, -0.192], [0.31, -0.225], [0.45, -0.24], [0.6, -0.225], [0.75, -0.17], [0.88, -0.1], [1, -0.088]],
  bottom: [[0, 0.02], [0.02, 0.05], [0.05, 0.07], [0.1, 0.1], [0.2, 0.165], [0.32, 0.21], [0.45, 0.232], [0.6, 0.205], [0.75, 0.15], [0.88, 0.1], [1, 0.09]],
  head: 0.22, eye: [0.15, -0.06],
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
    { on: 'back', from: 0.28, to: 0.86, tips: [[0.3, -0.315], [0.37, -0.372], [0.44, -0.37], [0.5, -0.325], [0.545, -0.28], [0.6, -0.29], [0.68, -0.305], [0.76, -0.3], [0.84, -0.25], [0.875, -0.12]], rays: 14, web: BLACK },
    { on: 'back', from: 0.29, to: 0.84, tips: [[0.31, -0.29], [0.375, -0.345], [0.44, -0.343], [0.495, -0.3], [0.545, -0.26], [0.6, -0.268], [0.68, -0.282], [0.75, -0.277], [0.82, -0.23], [0.85, -0.12]], rays: 14, web: ORANGE },
    { on: 'belly', from: 0.57, to: 0.84, tips: [[0.62, 0.29], [0.7, 0.31], [0.79, 0.275], [0.85, 0.14]], rays: 7, web: BLACK },
    { on: 'belly', from: 0.58, to: 0.82, tips: [[0.63, 0.265], [0.7, 0.285], [0.775, 0.252], [0.825, 0.14]], rays: 7, web: ORANGE },
    { base: [[0.985, -0.083], [0.985, 0.083]], tips: [[1.08, -0.175], [1.165, -0.14], [1.205, -0.05], [1.205, 0.05], [1.165, 0.14], [1.08, 0.175]], rays: 9, web: BLACK },
    { base: [[0.985, -0.078], [0.985, 0.078]], tips: [[1.07, -0.145], [1.14, -0.115], [1.18, -0.04], [1.18, 0.04], [1.14, 0.115], [1.07, 0.145]], rays: 9, web: ORANGE },
    { on: 'belly', pair: true, near: true, from: 0.31, to: 0.37, tips: [[0.38, 0.365], [0.44, 0.372], [0.49, 0.29]], rays: 4, web: ['#e2561c', '#ff8a2a', '#1c1226'], late: 1 },
    { pair: true, near: true, base: [[0.38, -0.02], [0.38, 0.09]], tips: [[0.47, -0.11], [0.56, -0.05], [0.58, 0.06], [0.5, 0.16]], rays: 6, web: BLACK, flap: 0.36 },
    { near: true, pair: true, base: [[0.38, -0.01], [0.38, 0.08]], tips: [[0.46, -0.085], [0.535, -0.035], [0.55, 0.05], [0.49, 0.13]], rays: 6, web: ORANGE, flap: 0.36 },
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
  top: [[0, 0.02], [0.012, -0.02], [0.04, -0.085], [0.1, -0.14], [0.2, -0.185], [0.3, -0.2], [0.42, -0.215], [0.55, -0.215], [0.7, -0.19], [0.8, -0.15], [0.9, -0.1], [1, -0.05]],
  bottom: [[0, 0.035], [0.015, 0.05], [0.05, 0.075], [0.1, 0.11], [0.2, 0.16], [0.3, 0.19], [0.4, 0.2], [0.5, 0.198], [0.6, 0.185], [0.7, 0.16], [0.8, 0.125], [0.9, 0.085], [1, 0.05]],
  head: 0.25, eye: [0.155, -0.125],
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
    { on: 'back', from: 0.2, to: 0.88, tips: [[0.22, -0.21], [0.32, -0.245], [0.46, -0.262], [0.6, -0.252], [0.74, -0.22], [0.86, -0.16], [0.9, -0.11]], rays: 20, web: BLACK },
    { on: 'back', from: 0.2, to: 0.87, tips: [[0.23, -0.2], [0.32, -0.232], [0.46, -0.248], [0.6, -0.238], [0.73, -0.207], [0.845, -0.15], [0.885, -0.105]], rays: 20 },
    { on: 'belly', from: 0.4, to: 0.88, tips: [[0.43, 0.222], [0.52, 0.228], [0.64, 0.215], [0.76, 0.18], [0.86, 0.13], [0.9, 0.08]], rays: 15, web: BLACK },
    { on: 'belly', from: 0.4, to: 0.87, tips: [[0.43, 0.212], [0.52, 0.216], [0.64, 0.203], [0.75, 0.168], [0.84, 0.12], [0.88, 0.075]], rays: 15 },
    { base: [[0.985, -0.048], [0.985, 0.048]], tips: [[1.19, -0.125], [1.2, -0.1], [1.18, 0], [1.2, 0.1], [1.19, 0.125]], rays: 9, web: BLACK },
    { base: [[0.98, -0.04], [0.98, 0.04]], tips: [[1.165, -0.09], [1.175, -0.07], [1.165, 0], [1.175, 0.07], [1.165, 0.09]], rays: 8, web: ['#ffc31a', '#ffe23a', '#fff28a'] },
    { on: 'belly', pair: true, near: true, from: 0.28, to: 0.31, tips: [[0.32, 0.235], [0.35, 0.228], [0.34, 0.2]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.245, 0.0], [0.245, 0.06]], tips: [[0.27, -0.135], [0.3, -0.125], [0.33, -0.02], [0.3, 0.06]], rays: 5, web: ['#1c3fd0', '#ffe23a', '#ffc31a'], flap: 0.42 },
  ],
}

const lionfish: Species = {
  name: 'Red lionfish',
  latin: 'Pterois volitans',
  cm: [16, 38], most: 46, place: 'Reefs of the western Pacific', status: 'Not at risk', sea: true, home: [155, -18],
  range: [[120, -15, 7], [125, 8, 9], [132, 29, 5], [150, -18, 9], [165, -20, 6], [-160, -18, 13]],
  about: 'It spreads its fins wide to herd small fish into a corner, then swallows them in one gulp. The spines on its back are venomous.',
  source: 'https://www.fishbase.se/summary/Pterois-volitans.html', odds: [0.5, 2], fight: 0.3,
  px: 118, reach: 1.27, sit: 0.54, pace: 2.6, paddle: 2, sway: 0.04,
  top: [[0, 0], [0.02, -0.03], [0.06, -0.07], [0.1, -0.105], [0.15, -0.15], [0.22, -0.185], [0.3, -0.21], [0.42, -0.225], [0.55, -0.215], [0.7, -0.18], [0.8, -0.135], [0.9, -0.09], [1, -0.058]],
  bottom: [[-0.01, 0.012], [0.03, 0.04], [0.1, 0.075], [0.2, 0.1], [0.3, 0.118], [0.45, 0.125], [0.6, 0.12], [0.75, 0.108], [0.9, 0.08], [1, 0.06]],
  head: 0.3, eye: [0.14, -0.126],
  mouth: [[-0.008, 0.008], [0.04, 0.022], [0.08, 0.035]],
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
    ...([[0.2, -0.17, 0.25, -0.36], [0.255, -0.185, 0.32, -0.42], [0.31, -0.2, 0.42, -0.455], [0.365, -0.208, 0.53, -0.455], [0.42, -0.215, 0.63, -0.45], [0.475, -0.212, 0.72, -0.44], [0.53, -0.208, 0.81, -0.42], [0.585, -0.2, 0.89, -0.38]] as const).map(
      ([x, y, tx, ty], i) => spine([x, y], [tx, ty], { late: i * 0.35 }),
    ),
    { on: 'back', from: 0.62, to: 0.9, tips: [[0.76, -0.3], [0.9, -0.32], [1.03, -0.25], [1.08, -0.13]], rays: 8, spots: true },
    { on: 'belly', from: 0.68, to: 0.88, tips: [[0.78, 0.3], [0.88, 0.37], [0.95, 0.33], [0.97, 0.15]], rays: 7, spots: true },
    { base: [[0.985, -0.055], [0.985, 0.055]], tips: [[1.1, -0.17], [1.22, -0.12], [1.27, 0], [1.22, 0.13], [1.1, 0.18]], rays: 9, spots: true },
    { base: [[0.12, -0.16], [0.145, -0.168]], tips: [[0.1, -0.25], [0.125, -0.26]], rays: 1, web: ['#b3202a', '#7a1424', '#ee7a52'], flap: 0.2 },
    { base: [[0.03, 0.04], [0.05, 0.055]], tips: [[0.01, 0.11], [0.035, 0.118]], rays: 1, web: ['#b3202a', '#ee7a52', '#ffd0b0'], flap: 0.2 },
    { on: 'belly', pair: true, near: true, from: 0.3, to: 0.36, tips: [[0.34, 0.33], [0.41, 0.345], [0.47, 0.27]], rays: 4, spiny: 0.3, spots: true, late: 1 },
    { pair: true, near: true, base: [[0.3, 0.0], [0.3, 0.1]], tips: [[0.55, -0.06], [0.8, -0.06], [0.95, 0.0], [0.85, 0.15], [0.7, 0.3], [0.58, 0.42], [0.45, 0.42], [0.36, 0.3]], rays: 9, spiny: 0.55, web: ['#7a1424', '#fff0da', '#ffd0b0'], flap: 0.22 },
  ],
}

const swordfish: Species = {
  name: 'Swordfish',
  latin: 'Xiphias gladius',
  cm: [140, 320], most: 455, place: 'Open oceans around the world', status: 'Near threatened', sea: true, home: [-40, 33],
  range: [[-45, 30, 20], [-15, -20, 18], [75, -15, 18], [160, 25, 20], [-135, 15, 22], [170, -25, 14]],
  about: 'It can warm its own eyes and brain, which helps it see when it hunts in cold, dark water. Grown-up swordfish have no scales.',
  source: 'https://www.fishbase.se/summary/Xiphias-gladius.html', odds: [0.3, 1], fight: 1,
  px: 174, reach: 1.17, sit: 0.54, pace: 4.6, paddle: 2.2, sway: 0.06,
  top: [[0, 0.002], [0.1, -0.003], [0.2, -0.007], [0.3, -0.013], [0.35, -0.022], [0.4, -0.042], [0.45, -0.06], [0.5, -0.075], [0.58, -0.087], [0.7, -0.075], [0.8, -0.056], [0.9, -0.035], [1, -0.012]],
  bottom: [[0, 0.004], [0.1, 0.006], [0.2, 0.008], [0.3, 0.012], [0.34, 0.022], [0.36, 0.035], [0.42, 0.045], [0.5, 0.07], [0.6, 0.088], [0.7, 0.08], [0.8, 0.06], [0.9, 0.035], [1, 0.012]],
  head: 0.52, eye: [0.41, -0.013],
  mouth: [[0.35, 0.012], [0.39, 0.02], [0.43, 0.028]],
  back: ['#3a1650', '#6a2b86', '#9a4fae', '#cf8fc4', '#f3cfcf', '#fdeedd', '#f0b9a8'],
  bands: [-0.62, -0.25, 0.05, 0.3, 0.6, 0.88], under: '#c67a90',
  web: ['#4a1d66', '#8a3f9e', '#c77cc0'], cheek: ['#e6a8c8', '#b26cba'], lip: '#fbe0d6', iris: '#8fe0ee', pupil: '#1c0c34',
  marks: (s, t) => (s < 0.33 ? (t < 0 ? '#6a2b86' : '#cf8fc4') : null),
  fins: [
    { on: 'back', from: 0.52, to: 0.6, tips: [[0.555, -0.16], [0.6, -0.21], [0.64, -0.23], [0.61, -0.185], [0.6, -0.14], [0.63, -0.1]], rays: 5 },
    { on: 'back', from: 0.9, to: 0.925, tips: [[0.93, -0.06], [0.945, -0.058], [0.945, -0.034]], rays: 1 },
    { on: 'belly', from: 0.78, to: 0.82, tips: [[0.84, 0.115], [0.855, 0.12], [0.84, 0.09], [0.85, 0.05]], rays: 3 },
    { on: 'belly', from: 0.9, to: 0.925, tips: [[0.93, 0.056], [0.945, 0.054], [0.945, 0.032]], rays: 1 },
    { base: [[0.98, -0.014], [0.98, 0.014]], tips: [[1.02, -0.05], [1.075, -0.122], [1.16, -0.176], [1.095, -0.112], [1.05, -0.045], [1.035, 0], [1.05, 0.045], [1.095, 0.112], [1.16, 0.176], [1.075, 0.122], [1.02, 0.05]], rays: 9, flap: 0.12 },
    { pair: true, near: true, base: [[0.53, 0.07], [0.56, 0.08]], tips: [[0.63, 0.195], [0.645, 0.2], [0.59, 0.115]], rays: 3, flap: 0.22 },
  ],
}

const sunfish: Species = {
  name: 'Ocean sunfish',
  latin: 'Mola mola',
  cm: [90, 250], most: 333, place: 'Warm and mild seas worldwide', status: 'Vulnerable', sea: true, home: [-20, 38],
  range: [[-30, 38, 18], [-15, -25, 18], [-130, 32, 14], [150, 32, 14], [80, -15, 18], [165, -35, 10]],
  about: 'It has no proper tail, just a frilly flap. It often lies on its side at the surface, and one female can carry as many as 300 million eggs.',
  source: 'https://www.fishbase.se/summary/Mola-mola.html', odds: [0.5, 0.3], fight: 0.7,
  px: 65, reach: 1.1, sit: 0.465, pace: 1.6, paddle: 1.7, sway: 0.02,
  top: [[0, -0.02], [0.01, -0.05], [0.05, -0.09], [0.1, -0.118], [0.2, -0.162], [0.3, -0.2], [0.4, -0.232], [0.5, -0.26], [0.62, -0.285], [0.75, -0.298], [0.85, -0.29], [0.95, -0.26]],
  bottom: [[0, 0.02], [0.01, 0.06], [0.05, 0.13], [0.1, 0.205], [0.2, 0.29], [0.3, 0.34], [0.4, 0.37], [0.5, 0.39], [0.62, 0.398], [0.72, 0.395], [0.85, 0.375], [0.95, 0.33]],
  end: 0.95, head: 2, eye: [0.147, -0.042],
  mouth: [[-0.005, 0], [0.02, 0.008], [0.04, 0.005]],
  back: ['#16485c', '#2f7f90', '#68b0b0', '#acd8c8', '#e2eedd', '#fdeedd', '#f2bfb0'],
  bands: [-0.86, -0.6, -0.25, 0.2, 0.6, 0.86], under: '#c98d8f',
  web: ['#1d566a', '#3f93a0', '#8fcabf'], cheek: ['#acd8c8', '#f6f6e6'], lip: '#fdeedd', iris: '#f6c95a', pupil: '#0f2636',
  marks: (_s, t, n, x, y) => (t > -0.8 && t < 0.5 && n.fbm(x / 3, y / 2.8, 13, 2) > 0.55 ? (t < -0.1 ? '#d6efe0' : '#8cc6bd') : null),
  fins: [
    { on: 'back', from: 0.7, to: 0.88, tips: [[0.82, -0.46], [0.9, -0.68], [0.95, -0.765], [0.945, -0.63], [0.925, -0.47], [0.905, -0.34]], rays: 5 },
    { on: 'belly', from: 0.72, to: 0.88, tips: [[0.77, 0.56], [0.81, 0.8], [0.84, 0.875], [0.86, 0.76], [0.865, 0.6], [0.875, 0.42]], rays: 5 },
    { base: [[0.93, -0.27], [0.93, 0.33]], tips: [[0.99, -0.28], [1.05, -0.2], [1.085, -0.08], [1.09, 0.05], [1.075, 0.18], [1.03, 0.28], [0.98, 0.34]], rays: 7, spiny: 0.2, flap: 0.1 },
    { pair: true, near: true, base: [[0.37, -0.02], [0.37, 0.04]], tips: [[0.42, -0.045], [0.48, -0.015], [0.47, 0.04]], rays: 4, flap: 0.4 },
  ],
}

export const sea: Species[] = [cod, mackerel, tuna, bass, mahi, clownfish, tang, lionfish, swordfish, sunfish]
