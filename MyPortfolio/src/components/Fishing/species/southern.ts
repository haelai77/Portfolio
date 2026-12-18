/** Fish of African and Australian rivers and lakes. */

import type { Species } from '../fish'

const nilePerch: Species = {
  name: 'Nile perch',
  latin: 'Lates niloticus',
  cm: [55, 165], most: 200, place: 'The Nile and West African rivers', status: 'Not at risk', home: [31, 2], range: [[32, 24, 5], [31, 10, 6], [35, 4, 3], [15, 12, 5], [-1, 12, 7], [20, 0, 5]],
  about: 'The ancient Egyptians held it sacred and buried it in its own cemetery. A whole city, Latopolis, was named after it.',
  source: 'https://www.fishbase.se/summary/Lates-niloticus.html', odds: [2, 3], fight: 0.95,
  px: 150, reach: 1.19, sit: 0.55, pace: 2.8, paddle: 2.4, sway: 0.06,
  top: [[0.004, 0.02], [0.02, -0.002], [0.064, -0.044], [0.13, -0.076], [0.2, -0.106], [0.27, -0.136], [0.33, -0.162], [0.41, -0.196], [0.48, -0.21], [0.6, -0.204], [0.69, -0.186], [0.78, -0.148], [0.87, -0.112], [0.94, -0.09], [1, -0.08]],
  bottom: [[-0.02, 0.03], [0, 0.05], [0.064, 0.06], [0.13, 0.086], [0.2, 0.106], [0.33, 0.138], [0.46, 0.16], [0.6, 0.162], [0.73, 0.148], [0.87, 0.116], [0.94, 0.094], [1, 0.08]],
  head: 0.345, eye: [0.11, -0.026],
  mouth: [[-0.012, 0.022], [0.045, 0.03], [0.095, 0.04], [0.13, 0.058]],
  back: ['#2a2a66', '#41509c', '#6d86c8', '#a3b8e6', '#d5def6', '#f8f0ee', '#d9b6d8'], scale: 5,
  bands: [-0.82, -0.6, -0.32, 0.05, 0.45, 0.8], under: '#a58cc4',
  web: ['#41407e', '#8b7fc0', '#e0b3c4'], cheek: ['#f8f0ee', '#b7a4dc'], lip: '#f8f0ee', iris: '#ffb52e', pupil: '#1c1740',
  fins: [
    { on: 'back', from: 0.425, to: 0.69, tips: [[0.47, -0.33], [0.53, -0.385], [0.58, -0.33], [0.62, -0.285], [0.66, -0.25], [0.7, -0.21]], rays: 8, spiny: 0.45 },
    { on: 'back', from: 0.7, to: 0.93, tips: [[0.74, -0.265], [0.8, -0.28], [0.87, -0.255], [0.93, -0.2], [0.97, -0.13]], rays: 7 },
    { base: [[0.985, -0.076], [0.985, 0.076]], tips: [[1.09, -0.16], [1.16, -0.115], [1.19, 0], [1.16, 0.115], [1.09, 0.16]], rays: 9 },
    { on: 'belly', from: 0.74, to: 0.93, tips: [[0.78, 0.185], [0.81, 0.2], [0.88, 0.175], [0.94, 0.14], [0.95, 0.1]], rays: 6 },
    { on: 'belly', pair: true, near: true, from: 0.34, to: 0.38, tips: [[0.45, 0.235], [0.49, 0.255], [0.5, 0.205]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.33, 0.0], [0.335, 0.05]], tips: [[0.45, 0.0], [0.52, 0.04], [0.5, 0.075], [0.42, 0.095]], rays: 4, flap: 0.32 },
  ],
}

/** The tigerfish's fangs, from the top lip down, over and over along the jaw. */
const teeth = ['xxxxxxx', 'xxx....', 'xxx..x.', '.x...x.', '.x..xxx', '....xxx']

const tigerfish: Species = {
  name: 'Goliath tigerfish',
  latin: 'Hydrocynus goliath',
  cm: [50, 120], most: 133, place: 'Congo basin, central Africa', status: 'Not at risk', home: [19, 0], range: [[19, 0, 5], [24, 0, 4], [17, -3, 3], [26, -6, 4], [29.7, -6, 2.5]],
  about: 'Its long, pointed teeth show even when its mouth is shut. It sheds a whole row of them together, and the new ones take about five days.',
  source: 'https://www.fishbase.se/summary/Hydrocynus-goliath.html', odds: [1, 0.4], fight: 1,
  px: 162, reach: 1.2, sit: 0.53, pace: 5.4, paddle: 3.4, sway: 0.07,
  top: [[-0.002, -0.004], [0.01, -0.01], [0.05, -0.02], [0.12, -0.044], [0.19, -0.076], [0.26, -0.102], [0.33, -0.127], [0.44, -0.15], [0.52, -0.158], [0.62, -0.146], [0.69, -0.127], [0.76, -0.103], [0.83, -0.085], [0.91, -0.064], [1, -0.05]],
  bottom: [[-0.002, 0.01], [0.023, 0.034], [0.066, 0.058], [0.122, 0.078], [0.23, 0.1], [0.33, 0.118], [0.44, 0.132], [0.51, 0.137], [0.62, 0.123], [0.72, 0.115], [0.8, 0.104], [0.9, 0.066], [1, 0.05]],
  head: 0.215, eye: [0.088, -0.012],
  mouth: [[0.002, 0.004], [0.05, 0.01], [0.09, 0.018]],
  back: ['#173f4c', '#24707a', '#4aa79e', '#93d3bb', '#d6efd3', '#fbf7e2', '#f7cfae'], scale: 5,
  bands: [-0.82, -0.62, -0.35, 0, 0.4, 0.8], under: '#e59a80',
  web: ['#9c2436', '#ee5a3c', '#ffa257'], cheek: ['#f5efc4', '#7cc4ae'], lip: '#fffdf0', iris: '#ffd23e', pupil: '#102a36',
  fins: [
    { on: 'back', from: 0.52, to: 0.68, tips: [[0.7, -0.29], [0.77, -0.32], [0.71, -0.23], [0.69, -0.165]], rays: 6, web: ['#173f4c', '#4aa79e', '#93d3bb'] },
    { on: 'back', from: 0.885, to: 0.93, tips: [[0.9, -0.1], [0.945, -0.098], [0.95, -0.07]], rays: 2, web: ['#173f4c', '#24707a', '#173f4c'] },
    { on: 'belly', from: 0.79, to: 0.92, tips: [[0.84, 0.19], [0.88, 0.218], [0.87, 0.16], [0.905, 0.11], [0.93, 0.07]], rays: 6 },
    { base: [[0.985, -0.05], [0.985, 0.05]], tips: [[1.16, -0.225], [1.2, -0.215], [1.08, -0.005], [1.2, 0.2], [1.16, 0.215]], rays: 12 },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.55, tips: [[0.6, 0.225], [0.64, 0.237], [0.62, 0.19], [0.6, 0.15]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.245, 0.075], [0.25, 0.1]], tips: [[0.34, 0.125], [0.36, 0.15], [0.32, 0.145]], rays: 3, flap: 0.3 },
  ],
  marks: (s, t, _n, x, y) => {
    const bite = teeth[y - Math.round(s * 17 - 0.3)]
    if (s < 0.14 && bite) return bite[x % 7] === 'x' ? '#fffdf0' : '#7a1f35'
    const row = [-0.55, -0.28, -0.01, 0.26].some((r) => Math.abs(t - r) < 0.055)
    return row && s > 0.26 && x % 11 < 9 ? '#1b5561' : null
  },
}

const elephantnose: Species = {
  name: 'Elephantnose fish',
  latin: 'Gnathonemus petersii',
  cm: [14, 30], most: 35, place: 'Rivers from the Niger to the Congo', status: 'Not at risk', home: [20, -1], range: [[20, 0, 6], [24, -5, 5], [12, 4, 4], [7, 7, 3.5]],
  about: 'The long trunk is its chin, and it pokes around in the mud with it. It finds worms in the dark by making a weak electric field.',
  source: 'https://www.fishbase.se/summary/Gnathonemus-petersii.html', odds: [0.6, 2.5], fight: 0.2,
  px: 160, reach: 1.18, sit: 0.49, pace: 3.4, paddle: 3.8, sway: 0.05,
  top: [[0.004, 0.116], [0.014, 0.106], [0.035, 0.08], [0.055, 0.05], [0.075, 0.012], [0.095, -0.024], [0.13, -0.054], [0.18, -0.074], [0.25, -0.087], [0.36, -0.095], [0.5, -0.098], [0.6, -0.095], [0.68, -0.086], [0.76, -0.056], [0.84, -0.018], [0.9, -0.002], [1, 0]],
  bottom: [[0, 0.122], [0.01, 0.132], [0.03, 0.114], [0.06, 0.088], [0.1, 0.07], [0.15, 0.066], [0.22, 0.094], [0.3, 0.117], [0.42, 0.13], [0.55, 0.132], [0.62, 0.127], [0.72, 0.094], [0.8, 0.062], [0.88, 0.036], [1, 0.034]],
  head: 0.25, eye: [0.152, 0.008],
  mouth: [[0.06, 0.058], [0.075, 0.06], [0.09, 0.064]],
  back: ['#241436', '#3f2358', '#5f3580', '#8450a0', '#a972b8', '#8a5aa8'],
  bands: [-0.6, -0.15, 0.3, 0.7, 0.92], under: '#8450a0',
  web: ['#3f2358', '#6d3f90', '#9a63b4'], cheek: ['#8450a0', '#6d3f90'], lip: '#c99ad0', iris: '#f5d060', pupil: '#150a22',
  marks: (s, t) => {
    const bar = Math.abs(s - 0.605 - t * t * 0.03 + t * 0.012) < 0.017 || Math.abs(s - 0.725 + t * t * 0.03 + t * 0.012) < 0.017
    return bar && Math.abs(t) < 0.97 ? '#fdf3ff' : null
  },
  fins: [
    { on: 'back', from: 0.69, to: 0.86, tips: [[0.72, -0.215], [0.755, -0.235], [0.81, -0.15], [0.86, -0.06], [0.89, -0.012]], rays: 7 },
    { on: 'belly', from: 0.6, to: 0.87, tips: [[0.65, 0.22], [0.7, 0.245], [0.77, 0.21], [0.84, 0.11], [0.89, 0.046]], rays: 8 },
    { base: [[0.985, 0], [0.985, 0.034]], tips: [[1.13, -0.1], [1.175, -0.09], [1.16, -0.045], [1.06, 0.017], [1.16, 0.079], [1.175, 0.124], [1.13, 0.134]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.45, to: 0.47, tips: [[0.48, 0.18], [0.5, 0.19], [0.505, 0.155]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.235, 0.06], [0.24, 0.085]], tips: [[0.38, 0.055], [0.44, 0.075], [0.4, 0.1]], rays: 3, flap: 0.36 },
  ],
}

const marbledLungfish: Species = {
  name: 'Marbled lungfish',
  latin: 'Protopterus aethiopicus',
  cm: [70, 160], most: 200, place: 'Nile basin and the great lakes of Africa', status: 'Not at risk', home: [33, 1.5], range: [[32.5, 9, 4], [32, 0, 4], [36, 3.5, 1.6], [29.8, -6, 2.5], [25, -5, 4], [18, -2, 5]],
  about: 'When its swamp dries up, it wraps itself in a cocoon under the mud and breathes through a small hole. It can wait there until the rain comes back.',
  source: 'https://www.fishbase.se/summary/Protopterus-aethiopicus.html', odds: [0.8, 2.2], fight: 0.5,
  px: 178, end: 1.06, reach: 1.1, sit: 0.46, pace: 2.6, paddle: 1.8, sway: 0.13,
  top: [[0, 0.004], [0.006, -0.006], [0.02, -0.016], [0.05, -0.026], [0.1, -0.038], [0.2, -0.048], [0.3, -0.055], [0.44, -0.062], [0.6, -0.058], [0.75, -0.043], [0.88, -0.02], [0.98, -0.006], [1.06, 0.004]],
  bottom: [[0, 0.008], [0.01, 0.012], [0.03, 0.015], [0.08, 0.018], [0.2, 0.022], [0.35, 0.024], [0.5, 0.026], [0.65, 0.028], [0.8, 0.025], [0.92, 0.014], [1.06, 0.008]],
  head: 0.13, eye: [0.055, -0.014],
  mouth: [[0.006, 0.01], [0.03, 0.014], [0.06, 0.018]],
  back: ['#3a2b4e', '#a8703e', '#dca04c', '#f3c767', '#fbe39b', '#fbd0b0'],
  bands: [-0.9, -0.6, -0.2, 0.35, 0.75], under: '#e09a86',
  web: ['#7d4c48', '#dca04c', '#f3c767'], cheek: ['#f3c767', '#fbd0b0'], lip: '#fbe39b', iris: '#fbe39b', pupil: '#231733',
  marks: (_s, t, n, x, y) => {
    const v = n.fbm(x / 6, y / 4, 41, 2) - t * 0.07
    return v > 0.47 && t < 0.75 ? (v > 0.53 ? '#33284e' : '#54406e') : null
  },
  fins: [
    { on: 'back', from: 0.36, to: 1.05, tips: [[0.45, -0.068], [0.6, -0.069], [0.75, -0.058], [0.88, -0.036], [0.97, -0.018], [1.065, 0.002]], rays: 22, web: ['#54406e', '#a8703e', '#dca04c'] },
    { on: 'belly', from: 0.62, to: 1.05, tips: [[0.72, 0.034], [0.85, 0.04], [0.95, 0.034], [1.065, 0.012]], rays: 16, web: ['#54406e', '#a8703e', '#dca04c'] },
    { root: [0.135, 0.014], to: [0.35, 0.15], thick: 0.006, fan: 0.006, rays: 1, pair: true, near: true, flap: 0.14 },
    { root: [0.57, 0.026], to: [0.79, 0.14], thick: 0.006, fan: 0.006, rays: 1, pair: true, near: true, flap: 0.14, late: 2 },
  ],
}

/** Its tail has upright stripes, so it is built from fans laid over each other, the longest at the back. */
const tilapiaTail = [1.21, 1.19, 1.161, 1.141, 1.112, 1.092, 1.062, 1.042].map((x, i) => {
  const out = (x - 0.985) / 0.225,
    mid = -0.035 + out * 0.025,
    tall = 0.075 + out * 0.064,
    web = i % 2 ? ['#f7b3b0', '#fbd3c4', '#f7b3b0'] : ['#4d2a5e', '#63346e', '#4d2a5e']
  return { base: [[0.985, -0.115], [0.985, 0.045]] as [[number, number], [number, number]], tips: [[x - 0.03 * out, mid - tall], [x - 0.005 * out, mid - tall * 0.6], [x, mid], [x - 0.005 * out, mid + tall * 0.6], [x - 0.03 * out, mid + tall]] as [number, number][], rays: 8, web, flap: 0.12 }
})

const nileTilapia: Species = {
  name: 'Nile tilapia',
  latin: 'Oreochromis niloticus',
  cm: [16, 45], most: 60, place: 'The Nile and West African rivers', status: 'Not at risk', home: [32.5, 26], range: [[32, 25, 5], [32, 12, 6], [37, 6, 4], [30, 0, 3], [12, 12, 6], [-5, 13, 8]],
  about: 'The ancient Egyptians farmed it, and it has its own hieroglyph. In their art it stood for being born again.',
  source: 'https://www.fishbase.se/summary/Oreochromis-niloticus.html', odds: [3, 1], fight: 0.4,
  px: 132, reach: 1.22, sit: 0.5, pace: 4, paddle: 3.2, sway: 0.05,
  top: [[0, 0.002], [0.006, -0.018], [0.04, -0.054], [0.1, -0.102], [0.16, -0.145], [0.22, -0.186], [0.3, -0.226], [0.4, -0.25], [0.55, -0.248], [0.7, -0.208], [0.82, -0.158], [0.92, -0.116], [1, -0.11]],
  bottom: [[0, 0.012], [0.01, 0.033], [0.05, 0.058], [0.12, 0.094], [0.2, 0.128], [0.3, 0.16], [0.42, 0.178], [0.55, 0.18], [0.65, 0.17], [0.77, 0.124], [0.88, 0.064], [1, 0.04]],
  head: 0.3, eye: [0.11, -0.05],
  mouth: [[0.002, 0.008], [0.03, 0.014], [0.055, 0.028]],
  back: ['#472a5c', '#7d4a84', '#b673a0', '#dda0b4', '#f5cbc4', '#fdeadb', '#f58f7c'], scale: 6,
  bands: [-0.85, -0.6, -0.28, 0.12, 0.5, 0.84], under: '#dd5a5e',
  web: ['#63346e', '#a85f98', '#f7b3b0'], cheek: ['#f58f7c', '#ee6f68'], lip: '#fdc0a8', iris: '#ffcf5a', pupil: '#241233',
  fins: [
    { on: 'back', from: 0.27, to: 0.9, tips: [[0.28, -0.3], [0.36, -0.36], [0.47, -0.375], [0.6, -0.35], [0.73, -0.315], [0.88, -0.28], [1.03, -0.235], [0.95, -0.16], [0.92, -0.12]], rays: 15, spiny: 0.28 },
    ...tilapiaTail,
    { on: 'belly', from: 0.62, to: 0.9, tips: [[0.66, 0.245], [0.75, 0.24], [0.88, 0.205], [1.02, 0.15], [0.93, 0.09], [0.9, 0.06]], rays: 8 },
    { on: 'belly', pair: true, near: true, from: 0.32, to: 0.36, tips: [[0.43, 0.345], [0.475, 0.365], [0.49, 0.31], [0.43, 0.24]], rays: 4, late: 1, web: ['#a63a5c', '#ee6f68', '#f9b09a'] },
    { pair: true, near: true, base: [[0.31, 0.04], [0.32, 0.095]], tips: [[0.55, 0.0], [0.69, 0.0], [0.6, 0.075], [0.45, 0.115]], rays: 4, web: ['#a63a5c', '#ee6f68', '#f9b09a'], flap: 0.3 },
  ],
}

const frontosa: Species = {
  name: 'Frontosa cichlid',
  latin: 'Cyphotilapia frontosa',
  cm: [15, 30], most: 33, place: 'Lake Tanganyika, East Africa', status: 'Near threatened', home: [29.4, -4.4], range: [[29.3, -4.4, 1.3]],
  about: 'The bump on its head keeps growing as it gets older. The mother carries her babies in her mouth, and the food she eats feeds them too.',
  source: 'https://www.fishbase.se/summary/Cyphotilapia-frontosa.html', odds: [0.8, 0.8], fight: 0.45,
  px: 124, reach: 1.25, sit: 0.49, pace: 2.6, paddle: 2.4, sway: 0.04,
  top: [[0, 0.03], [0.01, 0.002], [0.025, -0.036], [0.045, -0.094], [0.07, -0.152], [0.1, -0.2], [0.15, -0.234], [0.22, -0.25], [0.3, -0.258], [0.4, -0.26], [0.52, -0.248], [0.7, -0.202], [0.86, -0.143], [1, -0.094]],
  bottom: [[-0.004, 0.045], [0.004, 0.072], [0.04, 0.1], [0.12, 0.128], [0.22, 0.15], [0.32, 0.164], [0.45, 0.167], [0.6, 0.148], [0.75, 0.114], [0.88, 0.085], [1, 0.066]],
  head: 0.37, eye: [0.21, -0.075],
  mouth: [[-0.002, 0.055], [0.05, 0.062], [0.11, 0.08]],
  back: ['#1b1f5e', '#5f8fe0', '#93c1f4', '#c4e2fb', '#e8f6ff', '#d2dcff'],
  bands: [-0.92, -0.6, -0.2, 0.3, 0.75], under: '#8a96e4',
  web: ['#2b46b0', '#6fa6f0', '#bfe3ff'], cheek: ['#a9c9fa', '#7aa4ee'], lip: '#e8f6ff', iris: '#ffc84a', pupil: '#0d0f36',
  marks: (s, t, n, x, y) => {
    const at = s + t * 0.02 + (n.n(y / 5, 3) - 0.5) * 0.018,
      bar = [[0.205, 0.056], [0.4, 0.056], [0.57, 0.05], [0.745, 0.042], [0.875, 0.034], [0.975, 0.028]].some(([m, w]) => Math.abs(at - m) < w * (1 - Math.max(0, t) * 0.35))
    return bar && t < 0.9 ? (n.n(x / 5, y / 2, 14) > 0.72 ? '#3a46a8' : '#252a78') : null
  },
  fins: [
    { on: 'back', from: 0.3, to: 0.92, tips: [[0.31, -0.33], [0.38, -0.4], [0.5, -0.41], [0.65, -0.38], [0.8, -0.335], [0.95, -0.295], [1.1, -0.265], [1.0, -0.19], [0.94, -0.145]], rays: 15, spiny: 0.22 },
    { base: [[0.985, -0.09], [0.985, 0.064]], tips: [[1.26, -0.19], [1.235, -0.1], [1.215, -0.01], [1.235, 0.085], [1.26, 0.175]], rays: 10 },
    { on: 'belly', from: 0.62, to: 0.92, tips: [[0.72, 0.22], [0.85, 0.27], [1.02, 0.31], [0.95, 0.18], [0.92, 0.09]], rays: 7 },
    { on: 'belly', pair: true, near: true, from: 0.36, to: 0.4, tips: [[0.5, 0.32], [0.72, 0.44], [0.52, 0.26]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.4, 0.02], [0.4, 0.075]], tips: [[0.55, 0.0], [0.63, 0.05], [0.6, 0.1], [0.5, 0.125]], rays: 4, web: ['#2b46b0', '#8fc0f8', '#d6eeff'], flap: 0.32 },
  ],
}

/** Painted belly up, the way it swims: its `top` is the belly, and its back fins hang from the `bottom`. */
const upsideDownCatfish: Species = {
  name: 'Upside-down catfish',
  latin: 'Synodontis nigriventris',
  cm: [5, 9], most: 9.6, place: 'Congo basin, central Africa', status: 'Not at risk', home: [16.5, -3], range: [[17, -2, 4], [20, -4, 4], [18.5, 3, 3.5]],
  about: 'This is the right way up for it: it swims and feeds on its back, under leaves and logs. Young ones swim the usual way until they are about two months old.',
  source: 'https://www.fishbase.se/summary/Synodontis-nigriventris.html', odds: [0.8, 3], fight: 0.1,
  px: 146, reach: 1.2, sit: 0.39, pace: 4.4, paddle: 3.6, sway: 0.05,
  top: [[0.004, 0.02], [0.014, 0.004], [0.044, -0.002], [0.1, -0.013], [0.18, -0.022], [0.28, -0.03], [0.4, -0.035], [0.5, -0.032], [0.62, -0.026], [0.75, -0.016], [0.88, -0.006], [1, -0.006]],
  bottom: [[-0.004, 0.04], [0.004, 0.07], [0.044, 0.122], [0.1, 0.144], [0.2, 0.178], [0.3, 0.2], [0.4, 0.212], [0.5, 0.2], [0.62, 0.178], [0.75, 0.152], [0.85, 0.125], [0.93, 0.1], [1, 0.088]],
  head: 0.29, eye: [0.165, 0.058],
  mouth: [[0.008, 0.012], [0.03, 0.002], [0.055, -0.004]],
  back: ['#4a1f24', '#7c3a2a', '#b5632f', '#e0954a', '#f5c37c', '#fbe0ae'],
  bands: [-0.75, -0.45, -0.1, 0.4, 0.8], under: '#b5632f', spot: '#5e2830',
  web: ['#7c3a2a', '#f0b568', '#fbe0ae'], cheek: ['#e0954a', '#f5c37c'], lip: '#fbe0ae', iris: '#fff0c0', pupil: '#241016',
  marks: (s, _t, n, x, y) => (n.fbm(x / 5, y / 4, 51, 2) > 0.5 && s > 0.05 ? '#5e2830' : null),
  fins: [
    { on: 'belly', from: 0.37, to: 0.48, tips: [[0.48, 0.3], [0.61, 0.34], [0.74, 0.355], [0.68, 0.3], [0.6, 0.245]], rays: 6, spiny: 0.2 },
    { on: 'belly', from: 0.62, to: 0.86, tips: [[0.69, 0.198], [0.78, 0.19], [0.86, 0.158], [0.9, 0.11]], rays: 3, web: ['#7c3a2a', '#b5632f', '#e0954a'] },
    { base: [[0.985, -0.004], [0.985, 0.086]], tips: [[1.17, -0.145], [1.22, -0.13], [1.1, 0.041], [1.22, 0.21], [1.17, 0.225]], rays: 10, spots: true },
    { on: 'back', from: 0.76, to: 0.86, tips: [[0.81, -0.085], [0.87, -0.1], [0.92, -0.04]], rays: 5, spots: true },
    { on: 'back', pair: true, near: true, from: 0.55, to: 0.59, tips: [[0.64, -0.12], [0.72, -0.135], [0.69, -0.07]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.22, -0.01], [0.235, -0.04]], tips: [[0.45, -0.085], [0.57, -0.14], [0.42, -0.13], [0.33, -0.1]], rays: 4, flap: 0.3 },
    { root: [0.03, 0.004], to: [0.15, -0.255], thick: 0.006, fan: 0.006, rays: 1, near: true, flap: 0.16 },
    { root: [0.02, 0.002], to: [-0.045, -0.15], thick: 0.006, fan: 0.006, rays: 1, near: true, flap: 0.12 },
  ],
}

const murrayCod: Species = {
  name: 'Murray cod',
  latin: 'Maccullochella peelii',
  cm: [45, 120], most: 180, place: 'Murray and Darling rivers, Australia', status: 'Not at risk', home: [144, -35.5], range: [[142, -34.5, 3], [146, -34.5, 3], [147, -30.5, 3.5], [150, -28.5, 2], [140, -34.5, 1.5]],
  about: 'Australia’s biggest freshwater fish. It mostly eats other fish and crayfish, but now and then it takes a bird or a reptile too.',
  source: 'https://www.fishbase.se/summary/Maccullochella-peelii.html', odds: [1, 1.4], fight: 0.85,
  px: 158, reach: 1.19, sit: 0.48, pace: 2.4, paddle: 2.2, sway: 0.06,
  top: [[0, 0.004], [0.01, -0.014], [0.05, -0.03], [0.1, -0.038], [0.15, -0.048], [0.2, -0.062], [0.25, -0.082], [0.3, -0.092], [0.4, -0.098], [0.5, -0.098], [0.6, -0.092], [0.7, -0.074], [0.8, -0.05], [0.9, -0.016], [1, -0.004]],
  bottom: [[-0.024, 0.008], [-0.018, 0.03], [0, 0.058], [0.05, 0.076], [0.1, 0.095], [0.2, 0.128], [0.3, 0.155], [0.4, 0.185], [0.5, 0.185], [0.6, 0.155], [0.68, 0.134], [0.8, 0.1], [0.9, 0.074], [1, 0.07]],
  head: 0.33, eye: [0.105, -0.022],
  mouth: [[-0.016, 0.01], [0.05, 0.024], [0.11, 0.042], [0.165, 0.068]],
  back: ['#24401f', '#4a7a2c', '#86a834', '#bccb4e', '#e4e184', '#fbf6cf', '#f3e3b0'],
  bands: [-0.88, -0.66, -0.36, 0.1, 0.5, 0.82], under: '#c9b878',
  web: ['#24401f', '#5c8a38', '#a4bc4a'], cheek: ['#bccb4e', '#e4e184'], lip: '#fbf6cf', iris: '#f5a83c', pupil: '#16240f',
  marks: (_s, t, n, x, y) => {
    const v = n.fbm(x / 4, y / 2.6, 61, 2) - Math.max(0, t) * 0.14
    return v > 0.47 && t < 0.62 ? (v > 0.56 ? '#24401f' : '#3a6626') : null
  },
  fins: [
    { on: 'back', from: 0.45, to: 0.67, tips: [[0.47, -0.135], [0.53, -0.145], [0.6, -0.14], [0.65, -0.125], [0.675, -0.1]], rays: 11, spiny: 0.45 },
    { on: 'back', from: 0.68, to: 0.9, tips: [[0.72, -0.16], [0.79, -0.175], [0.86, -0.15], [0.9, -0.1], [0.905, -0.035]], rays: 7 },
    { base: [[0.985, -0.004], [0.985, 0.07]], tips: [[1.08, -0.09], [1.15, -0.09], [1.18, 0.03], [1.15, 0.15], [1.08, 0.15]], rays: 10 },
    { on: 'belly', from: 0.68, to: 0.88, tips: [[0.74, 0.19], [0.8, 0.2], [0.87, 0.17], [0.89, 0.105]], rays: 6 },
    { on: 'belly', pair: true, near: true, from: 0.27, to: 0.3, tips: [[0.3, 0.255], [0.325, 0.262], [0.35, 0.232], [0.33, 0.2]], rays: 4, late: 1, web: ['#c9b878', '#fbf6cf', '#fffdf0'] },
    { pair: true, near: true, base: [[0.33, 0.04], [0.335, 0.1]], tips: [[0.43, -0.005], [0.49, 0.03], [0.5, 0.08], [0.46, 0.13]], rays: 5, web: ['#4a7a2c', '#bccb4e', '#e4e184'], flap: 0.3 },
  ],
}

const barramundi: Species = {
  name: 'Barramundi',
  latin: 'Lates calcarifer',
  cm: [50, 120], most: 200, place: 'Coasts and rivers from India to Australia', status: 'Not at risk', home: [133, -13.5], range: [[134, -14, 5], [143, -14, 4], [143, -8, 3], [104, 10, 6], [84, 17, 6], [116, 0, 6]],
  about: 'Almost all of them start life as males. After a few years most turn into females, so nearly every really big one is female.',
  source: 'https://www.fishbase.se/summary/Lates-calcarifer.html', odds: [2, 2.6], fight: 0.9,
  px: 164, reach: 1.18, sit: 0.53, pace: 4.2, paddle: 3, sway: 0.07,
  top: [[0.012, -0.006], [0.026, -0.022], [0.06, -0.04], [0.1, -0.056], [0.2, -0.096], [0.3, -0.135], [0.4, -0.163], [0.5, -0.173], [0.62, -0.163], [0.76, -0.124], [0.86, -0.084], [0.92, -0.062], [1, -0.052]],
  bottom: [[-0.022, 0.004], [-0.006, 0.022], [0.05, 0.046], [0.1, 0.06], [0.2, 0.09], [0.3, 0.114], [0.45, 0.134], [0.6, 0.142], [0.72, 0.136], [0.82, 0.118], [0.9, 0.096], [1, 0.088]],
  head: 0.29, eye: [0.075, -0.034],
  mouth: [[-0.018, 0.004], [0.035, 0.014], [0.08, 0.028], [0.125, 0.05]],
  back: ['#4a3414', '#8a6420', '#c8962c', '#ecc44c', '#f8e490', '#fdf7d6', '#e6d2a0'], scale: 5,
  bands: [-0.85, -0.65, -0.4, -0.1, 0.3, 0.75], under: '#c29a58',
  web: ['#3a2a1c', '#6e5020', '#e0a834'], cheek: ['#f8e490', '#fdf7d6'], lip: '#fdf7d6', iris: '#ff5f7a', pupil: '#2a1420',
  fins: [
    { on: 'back', from: 0.4, to: 0.63, tips: [[0.42, -0.24], [0.465, -0.31], [0.505, -0.325], [0.55, -0.27], [0.6, -0.215], [0.64, -0.18]], rays: 6, spiny: 0.4 },
    { on: 'back', from: 0.65, to: 0.9, tips: [[0.7, -0.21], [0.78, -0.215], [0.86, -0.18], [0.92, -0.12], [0.92, -0.07]], rays: 7 },
    { base: [[0.985, -0.05], [0.985, 0.086]], tips: [[1.12, -0.12], [1.2, -0.085], [1.22, 0.01], [1.2, 0.105], [1.12, 0.145]], rays: 9 },
    { on: 'belly', from: 0.71, to: 0.86, tips: [[0.76, 0.225], [0.83, 0.24], [0.9, 0.205], [0.92, 0.135]], rays: 5 },
    { on: 'belly', pair: true, near: true, from: 0.36, to: 0.4, tips: [[0.47, 0.23], [0.53, 0.245], [0.52, 0.19]], rays: 4, late: 1, web: ['#8a6420', '#ecc44c', '#f8e490'] },
    { pair: true, near: true, base: [[0.28, 0.005], [0.29, 0.05]], tips: [[0.4, 0.0], [0.45, 0.03], [0.44, 0.06], [0.38, 0.08]], rays: 4, web: ['#8a6420', '#ecc44c', '#f8e490'], flap: 0.32 },
  ],
}

const australianLungfish: Species = {
  name: 'Australian lungfish',
  latin: 'Neoceratodus forsteri',
  cm: [80, 130], most: 170, place: 'Burnett and Mary rivers, Queensland', status: 'Endangered', home: [151.8, -25.3], range: [[151.8, -25.4, 1.4]],
  about: 'One called Methuselah has lived in a San Francisco aquarium since 1938. She likes belly rubs and fresh figs.',
  source: 'https://www.fishbase.se/summary/Neoceratodus-forsteri.html', odds: [0.2, 0.5], fight: 0.5,
  px: 172, end: 1.06, reach: 1.12, sit: 0.49, pace: 1.8, paddle: 1.7, sway: 0.07,
  top: [[0, 0.016], [0.01, 0.002], [0.05, -0.005], [0.1, -0.015], [0.15, -0.027], [0.2, -0.037], [0.3, -0.047], [0.42, -0.052], [0.55, -0.052], [0.7, -0.043], [0.85, -0.028], [0.96, -0.014], [1.06, 0.002]],
  bottom: [[0, 0.024], [0.01, 0.035], [0.05, 0.047], [0.1, 0.055], [0.2, 0.075], [0.3, 0.094], [0.42, 0.106], [0.55, 0.108], [0.65, 0.098], [0.75, 0.077], [0.88, 0.055], [0.98, 0.034], [1.06, 0.008]],
  head: 0.19, eye: [0.075, 0.002],
  mouth: [[0.012, 0.03], [0.04, 0.036], [0.07, 0.042]],
  back: ['#1f3a34', '#2f5f48', '#5a8a4c', '#93ab50', '#e8b455', '#f79a5e', '#f7b88c'],
  bands: [-0.7, -0.38, 0, 0.3, 0.55, 0.85], under: '#d8694a',
  web: ['#2f5f48', '#5f8c50', '#a9b45a'], cheek: ['#93ab50', '#e8b455'], lip: '#f7c08c', iris: '#f7e08c', pupil: '#101f1e',
  marks: (s, t, n, x, y) => {
    const row = Math.floor(y / 6),
      v = y / 6 - row - 0.5,
      u = x / 11 + (row & 1) * 0.5 + v * v * 0.8,
      along = u - Math.floor(u),
      tone = t < -0.4 ? 0 : t < 0.12 ? 1 : 2
    if (s < 0.29 || s > 0.92 || Math.abs(t) > 0.85) return null
    if (along > 0.8) return ['#1f3a34', '#264c40', '#c9603f'][tone] // big scales, each with a dark edge
    return along > 0.2 && n.n(Math.floor(u) * 3.1, row * 2.3, 7) > 0.55 ? ['#5a8a4c', '#b4c45a', '#ffd08a'][tone] : null
  },
  fins: [
    { on: 'back', from: 0.52, to: 1.05, tips: [[0.6, -0.085], [0.72, -0.098], [0.85, -0.09], [0.97, -0.06], [1.1, 0]], rays: 18 },
    { on: 'belly', from: 0.72, to: 1.05, tips: [[0.78, 0.09], [0.88, 0.084], [0.98, 0.06], [1.1, 0.008]], rays: 12 },
    { root: [0.6, 0.085], to: [0.69, 0.14], thick: 0.026, fan: 0.11, rays: 6, pair: true, near: true, flap: 0.34, late: 3.1 },
    { root: [0.18, 0.062], to: [0.3, 0.13], thick: 0.03, fan: 0.145, rays: 5, pair: true, near: true, flap: 0.36 },
  ],
}

export const southern: Species[] = [nilePerch, tigerfish, elephantnose, marbledLungfish, nileTilapia, frontosa, upsideDownCatfish, murrayCod, barramundi, australianLungfish]
