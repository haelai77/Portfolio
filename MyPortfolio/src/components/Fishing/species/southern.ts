/** Fish of African and Australian rivers and lakes. */

import type { Species } from '../fish'

const nilePerch: Species = {
  name: 'Nile perch',
  latin: 'Lates niloticus',
  cm: [55, 165], most: 200, place: 'The Nile and West African rivers', status: 'Not at risk', home: [31, 2], range: [[32, 24, 5], [31, 10, 6], [35, 4, 3], [15, 12, 5], [-1, 12, 7], [20, 0, 5]],
  about: 'The ancient Egyptians held it sacred and buried it in its own cemetery. A whole city, Latopolis, was named after it.',
  source: 'https://www.fishbase.se/summary/Lates-niloticus.html', odds: [2, 3], fight: 0.95,
  px: 160, reach: 1.19, sit: 0.53, pace: 2.8, paddle: 2.4, sway: 0.06,
  top: [[0.004, 0.02], [0.02, -0.002], [0.08, -0.034], [0.15, -0.062], [0.22, -0.12], [0.33, -0.19], [0.46, -0.205], [0.62, -0.17], [0.78, -0.095], [0.9, -0.062], [1, -0.066]],
  bottom: [[-0.02, 0.032], [0, 0.06], [0.07, 0.092], [0.16, 0.128], [0.3, 0.168], [0.46, 0.175], [0.63, 0.142], [0.79, 0.078], [0.9, 0.058], [1, 0.064]],
  head: 0.32, eye: [0.135, -0.022],
  mouth: [[-0.012, 0.024], [0.05, 0.04], [0.105, 0.062], [0.14, 0.088]],
  back: ['#2a2a66', '#41509c', '#6d86c8', '#a3b8e6', '#d5def6', '#f8f0ee', '#d9b6d8'], scale: 5,
  bands: [-0.82, -0.6, -0.32, 0.05, 0.45, 0.8], under: '#a58cc4',
  web: ['#41407e', '#8b7fc0', '#e0b3c4'], cheek: ['#f8f0ee', '#b7a4dc'], lip: '#f8f0ee', iris: '#ffb52e', pupil: '#1c1740',
  fins: [
    { on: 'back', from: 0.36, to: 0.6, tips: [[0.36, -0.25], [0.4, -0.325], [0.46, -0.315], [0.54, -0.25], [0.61, -0.185]], rays: 7, spiny: 0.45 },
    { on: 'back', from: 0.62, to: 0.82, tips: [[0.67, -0.25], [0.75, -0.262], [0.84, -0.22], [0.87, -0.15], [0.85, -0.09]], rays: 7 },
    { base: [[0.985, -0.062], [0.985, 0.062]], tips: [[1.12, -0.14], [1.175, -0.09], [1.19, 0], [1.175, 0.09], [1.12, 0.14]], rays: 9 },
    { on: 'belly', from: 0.66, to: 0.8, tips: [[0.72, 0.205], [0.79, 0.215], [0.86, 0.17], [0.85, 0.1]], rays: 6 },
    { on: 'belly', pair: true, near: true, from: 0.36, to: 0.4, tips: [[0.43, 0.262], [0.475, 0.252], [0.49, 0.2]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.335, 0.04], [0.335, 0.085]], tips: [[0.44, 0.02], [0.48, 0.055], [0.46, 0.105], [0.4, 0.125]], rays: 4, flap: 0.32 },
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
  top: [[-0.004, -0.018], [0.01, -0.044], [0.06, -0.068], [0.14, -0.09], [0.26, -0.132], [0.42, -0.142], [0.6, -0.108], [0.78, -0.06], [0.91, -0.04], [1, -0.046]],
  bottom: [[-0.002, 0.03], [0.014, 0.058], [0.07, 0.085], [0.17, 0.104], [0.32, 0.126], [0.48, 0.12], [0.66, 0.088], [0.81, 0.052], [0.91, 0.038], [1, 0.046]],
  head: 0.235, eye: [0.128, -0.035],
  mouth: [[0.004, -0.018], [0.06, -0.014], [0.102, -0.008]],
  back: ['#173f4c', '#24707a', '#4aa79e', '#93d3bb', '#d6efd3', '#fbf7e2', '#f7cfae'], scale: 5,
  bands: [-0.82, -0.62, -0.35, 0, 0.4, 0.8], under: '#e59a80',
  web: ['#9c2436', '#ee5a3c', '#ffa257'], cheek: ['#f5efc4', '#7cc4ae'], lip: '#fffdf0', iris: '#ffd23e', pupil: '#102a36',
  fins: [
    { on: 'back', from: 0.45, to: 0.55, tips: [[0.555, -0.3], [0.59, -0.305], [0.575, -0.24], [0.585, -0.13]], rays: 6, web: ['#173f4c', '#4aa79e', '#93d3bb'] },
    { on: 'back', from: 0.78, to: 0.815, tips: [[0.82, -0.1], [0.85, -0.1], [0.848, -0.066]], rays: 2, web: ['#173f4c', '#24707a', '#173f4c'] },
    { on: 'belly', from: 0.67, to: 0.79, tips: [[0.745, 0.205], [0.785, 0.2], [0.785, 0.13], [0.835, 0.07]], rays: 6 },
    { base: [[0.985, -0.044], [0.985, 0.044]], tips: [[1.165, -0.23], [1.19, -0.2], [1.085, 0], [1.19, 0.2], [1.165, 0.23]], rays: 12 },
    { on: 'belly', pair: true, near: true, from: 0.44, to: 0.49, tips: [[0.5, 0.22], [0.535, 0.215], [0.555, 0.155]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.25, 0.06], [0.26, 0.09]], tips: [[0.385, 0.088], [0.4, 0.11], [0.345, 0.128]], rays: 3, flap: 0.3 },
  ],
  marks: (s, t, _n, x, y) => {
    const bite = teeth[y - Math.round(s * 11 - 2.2) - 1]
    if (s < 0.104 && bite) return bite[x % 7] === 'x' ? '#fffdf0' : '#7a1f35'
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
  top: [[0, 0.15], [0.012, 0.132], [0.06, 0.098], [0.1, 0.045], [0.14, -0.02], [0.21, -0.082], [0.34, -0.122], [0.5, -0.128], [0.65, -0.098], [0.79, -0.034], [0.88, -0.018], [1, -0.026]],
  bottom: [[-0.005, 0.158], [0.014, 0.178], [0.065, 0.152], [0.11, 0.118], [0.17, 0.112], [0.3, 0.13], [0.46, 0.132], [0.62, 0.108], [0.78, 0.036], [0.88, 0.018], [1, 0.026]],
  head: 0.27, eye: [0.175, 0.0],
  mouth: [[0.086, 0.066], [0.1, 0.072], [0.118, 0.082]],
  back: ['#241436', '#3f2358', '#5f3580', '#8450a0', '#a972b8', '#8a5aa8'],
  bands: [-0.6, -0.15, 0.3, 0.7, 0.92], under: '#8450a0',
  web: ['#3f2358', '#6d3f90', '#9a63b4'], cheek: ['#8450a0', '#6d3f90'], lip: '#c99ad0', iris: '#f5d060', pupil: '#150a22',
  marks: (s, t) => {
    const bar = Math.abs(s - 0.605 - t * t * 0.03 + t * 0.012) < 0.017 || Math.abs(s - 0.725 + t * t * 0.03 + t * 0.012) < 0.017
    return bar && Math.abs(t) < 0.97 ? '#fdf3ff' : null
  },
  fins: [
    { on: 'back', from: 0.58, to: 0.78, tips: [[0.64, -0.205], [0.68, -0.228], [0.73, -0.17], [0.79, -0.11], [0.825, -0.06]], rays: 7 },
    { on: 'belly', from: 0.56, to: 0.78, tips: [[0.62, 0.222], [0.665, 0.245], [0.73, 0.18], [0.79, 0.115], [0.825, 0.06]], rays: 8 },
    { base: [[0.985, -0.024], [0.985, 0.024]], tips: [[1.13, -0.155], [1.17, -0.14], [1.165, -0.085], [1.05, 0], [1.165, 0.085], [1.17, 0.14], [1.13, 0.155]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.4, to: 0.43, tips: [[0.445, 0.178], [0.475, 0.17], [0.485, 0.14]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.28, 0.035], [0.285, 0.065]], tips: [[0.4, 0.01], [0.425, 0.035], [0.39, 0.075]], rays: 3, flap: 0.36 },
  ],
}

const marbledLungfish: Species = {
  name: 'Marbled lungfish',
  latin: 'Protopterus aethiopicus',
  cm: [70, 160], most: 200, place: 'Nile basin and the great lakes of Africa', status: 'Not at risk', home: [33, 1.5], range: [[32.5, 9, 4], [32, 0, 4], [36, 3.5, 1.6], [29.8, -6, 2.5], [25, -5, 4], [18, -2, 5]],
  about: 'When its swamp dries up, it wraps itself in a cocoon under the mud and breathes through a small hole. It can wait there until the rain comes back.',
  source: 'https://www.fishbase.se/summary/Protopterus-aethiopicus.html', odds: [0.8, 2.2], fight: 0.5,
  px: 178, end: 1.06, reach: 1.1, sit: 0.46, pace: 2.6, paddle: 1.8, sway: 0.13,
  top: [[0, 0.006], [0.008, -0.016], [0.05, -0.034], [0.13, -0.052], [0.26, -0.066], [0.44, -0.068], [0.62, -0.056], [0.8, -0.034], [0.94, -0.014], [1.06, -0.003]],
  bottom: [[-0.004, 0.012], [0.006, 0.03], [0.05, 0.046], [0.14, 0.06], [0.28, 0.076], [0.44, 0.078], [0.6, 0.06], [0.8, 0.034], [0.94, 0.014], [1.06, 0.004]],
  head: 0.19, eye: [0.085, -0.014],
  mouth: [[-0.002, 0.012], [0.04, 0.012], [0.08, 0.018], [0.11, 0.03]],
  back: ['#3a2b4e', '#a8703e', '#dca04c', '#f3c767', '#fbe39b', '#fbd0b0'],
  bands: [-0.9, -0.6, -0.2, 0.35, 0.75], under: '#e09a86',
  web: ['#7d4c48', '#dca04c', '#f3c767'], cheek: ['#f3c767', '#fbd0b0'], lip: '#fbe39b', iris: '#fbe39b', pupil: '#231733',
  marks: (_s, t, n, x, y) => {
    const v = n.fbm(x / 6, y / 4, 41, 2) - t * 0.07
    return v > 0.47 && t < 0.75 ? (v > 0.53 ? '#33284e' : '#54406e') : null
  },
  fins: [
    { on: 'back', from: 0.46, to: 1.05, tips: [[0.54, -0.096], [0.66, -0.116], [0.8, -0.102], [0.94, -0.06], [1.08, -0.006]], rays: 22, web: ['#54406e', '#a8703e', '#dca04c'] },
    { on: 'belly', from: 0.64, to: 1.05, tips: [[0.7, 0.086], [0.8, 0.09], [0.94, 0.056], [1.08, 0.008]], rays: 16, web: ['#54406e', '#a8703e', '#dca04c'] },
    { root: [0.17, 0.01], to: [0.315, 0.215], thick: 0.007, fan: 0.006, rays: 1, pair: true, near: true, flap: 0.14 },
    { root: [0.55, 0.01], to: [0.7, 0.2], thick: 0.007, fan: 0.006, rays: 1, pair: true, near: true, flap: 0.14, late: 2 },
  ],
}

/** Its tail has upright stripes, so it is built from fans laid over each other, the longest at the back. */
const tilapiaTail = [1.19, 1.172, 1.145, 1.127, 1.1, 1.082, 1.055, 1.037].map((x, i) => {
  const out = (x - 0.985) / 0.205,
    tall = 0.062 + out * 0.088,
    web = i % 2 ? ['#f7b3b0', '#fbd3c4', '#f7b3b0'] : ['#4d2a5e', '#63346e', '#4d2a5e']
  return { base: [[0.985, -0.062], [0.985, 0.062]] as [[number, number], [number, number]], tips: [[x - 0.045 * out, -tall], [x - 0.01 * out, -tall * 0.6], [x, 0], [x - 0.01 * out, tall * 0.6], [x - 0.045 * out, tall]] as [number, number][], rays: 8, web, flap: 0.12 }
})

const nileTilapia: Species = {
  name: 'Nile tilapia',
  latin: 'Oreochromis niloticus',
  cm: [16, 45], most: 60, place: 'The Nile and West African rivers', status: 'Not at risk', home: [32.5, 26], range: [[32, 25, 5], [32, 12, 6], [37, 6, 4], [30, 0, 3], [12, 12, 6], [-5, 13, 8]],
  about: 'The ancient Egyptians farmed it, and it has its own hieroglyph. In their art it stood for being born again.',
  source: 'https://www.fishbase.se/summary/Oreochromis-niloticus.html', odds: [3, 1], fight: 0.4,
  px: 150, reach: 1.19, sit: 0.52, pace: 4, paddle: 3.2, sway: 0.05,
  top: [[0, 0.01], [0.008, -0.014], [0.06, -0.06], [0.14, -0.13], [0.25, -0.2], [0.4, -0.23], [0.57, -0.205], [0.75, -0.13], [0.88, -0.07], [1, -0.066]],
  bottom: [[0, 0.016], [0.01, 0.038], [0.06, 0.08], [0.16, 0.142], [0.3, 0.19], [0.46, 0.2], [0.62, 0.178], [0.77, 0.112], [0.88, 0.066], [1, 0.066]],
  head: 0.3, eye: [0.13, -0.05],
  mouth: [[0.002, 0.016], [0.03, 0.02], [0.058, 0.034]],
  back: ['#472a5c', '#7d4a84', '#b673a0', '#dda0b4', '#f5cbc4', '#fdeadb', '#f58f7c'], scale: 6,
  bands: [-0.85, -0.6, -0.28, 0.12, 0.5, 0.84], under: '#dd5a5e',
  web: ['#63346e', '#a85f98', '#f7b3b0'], cheek: ['#f58f7c', '#ee6f68'], lip: '#fdc0a8', iris: '#ffcf5a', pupil: '#241233',
  fins: [
    { on: 'back', from: 0.24, to: 0.8, tips: [[0.25, -0.245], [0.33, -0.31], [0.46, -0.325], [0.6, -0.3], [0.73, -0.26], [0.86, -0.225], [0.94, -0.165], [0.87, -0.09]], rays: 15, spiny: 0.28 },
    ...tilapiaTail,
    { on: 'belly', from: 0.6, to: 0.8, tips: [[0.66, 0.235], [0.76, 0.25], [0.88, 0.22], [0.93, 0.16], [0.86, 0.085]], rays: 8 },
    { on: 'belly', pair: true, near: true, from: 0.33, to: 0.38, tips: [[0.4, 0.288], [0.46, 0.3], [0.49, 0.22]], rays: 4, late: 1, web: ['#a63a5c', '#ee6f68', '#f9b09a'] },
    { pair: true, near: true, base: [[0.31, 0.04], [0.31, 0.085]], tips: [[0.46, 0.05], [0.54, 0.085], [0.46, 0.115], [0.39, 0.12]], rays: 4, web: ['#a63a5c', '#ee6f68', '#f9b09a'], flap: 0.3 },
  ],
}

const frontosa: Species = {
  name: 'Frontosa cichlid',
  latin: 'Cyphotilapia frontosa',
  cm: [15, 30], most: 33, place: 'Lake Tanganyika, East Africa', status: 'Near threatened', home: [29.4, -4.4], range: [[29.3, -4.4, 1.3]],
  about: 'The bump on its head keeps growing as it gets older. The mother carries her babies in her mouth, and the food she eats feeds them too.',
  source: 'https://www.fishbase.se/summary/Cyphotilapia-frontosa.html', odds: [0.8, 0.8], fight: 0.45,
  px: 150, reach: 1.22, sit: 0.53, pace: 2.6, paddle: 2.4, sway: 0.04,
  top: [[0, 0.04], [0.008, 0.018], [0.035, -0.02], [0.05, -0.11], [0.085, -0.205], [0.16, -0.245], [0.25, -0.225], [0.36, -0.222], [0.52, -0.19], [0.7, -0.12], [0.86, -0.066], [1, -0.062]],
  bottom: [[-0.004, 0.05], [0.004, 0.075], [0.06, 0.11], [0.16, 0.15], [0.3, 0.178], [0.45, 0.178], [0.6, 0.146], [0.75, 0.09], [0.87, 0.06], [1, 0.062]],
  head: 0.29, eye: [0.135, -0.04],
  mouth: [[-0.002, 0.052], [0.03, 0.054], [0.065, 0.074]],
  back: ['#1b1f5e', '#5f8fe0', '#93c1f4', '#c4e2fb', '#e8f6ff', '#d2dcff'],
  bands: [-0.92, -0.6, -0.2, 0.3, 0.75], under: '#8a96e4',
  web: ['#2b46b0', '#6fa6f0', '#bfe3ff'], cheek: ['#a9c9fa', '#7aa4ee'], lip: '#e8f6ff', iris: '#ffc84a', pupil: '#0d0f36',
  marks: (s, t, n, x, y) => {
    const at = s + t * 0.02 + (n.n(y / 5, 3) - 0.5) * 0.018,
      bar = [[0.165, 0.048], [0.365, 0.042], [0.505, 0.04], [0.64, 0.036], [0.77, 0.032], [0.9, 0.028]].some(([m, w]) => Math.abs(at - m) < w * (1 - Math.max(0, t) * 0.35))
    return bar && t < 0.9 ? (n.n(x / 5, y / 2, 14) > 0.72 ? '#3a46a8' : '#252a78') : null
  },
  fins: [
    { on: 'back', from: 0.3, to: 0.82, tips: [[0.32, -0.275], [0.4, -0.3], [0.54, -0.28], [0.68, -0.235], [0.84, -0.2], [1.02, -0.21], [0.95, -0.14], [0.88, -0.08]], rays: 13, spiny: 0.22 },
    { base: [[0.985, -0.058], [0.985, 0.058]], tips: [[1.2, -0.17], [1.175, -0.09], [1.15, 0], [1.175, 0.09], [1.2, 0.17]], rays: 10 },
    { on: 'belly', from: 0.6, to: 0.78, tips: [[0.68, 0.19], [0.78, 0.2], [0.97, 0.22], [0.9, 0.14], [0.85, 0.08]], rays: 7 },
    { on: 'belly', pair: true, near: true, from: 0.32, to: 0.37, tips: [[0.46, 0.27], [0.57, 0.29], [0.48, 0.215]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.3, 0.04], [0.3, 0.085]], tips: [[0.42, 0.015], [0.47, 0.05], [0.44, 0.1], [0.38, 0.118]], rays: 4, web: ['#2b46b0', '#8fc0f8', '#d6eeff'], flap: 0.32 },
  ],
}

/** Painted belly up, the way it swims: its `top` is the belly, and its back fins hang from the `bottom`. */
const upsideDownCatfish: Species = {
  name: 'Upside-down catfish',
  latin: 'Synodontis nigriventris',
  cm: [5, 9], most: 9.6, place: 'Congo basin, central Africa', status: 'Not at risk', home: [16.5, -3], range: [[17, -2, 4], [20, -4, 4], [18.5, 3, 3.5]],
  about: 'This is the right way up for it: it swims and feeds on its back, under leaves and logs. Young ones swim the usual way until they are about two months old.',
  source: 'https://www.fishbase.se/summary/Synodontis-nigriventris.html', odds: [0.8, 3], fight: 0.1,
  px: 146, reach: 1.2, sit: 0.42, pace: 4.4, paddle: 3.6, sway: 0.05,
  top: [[0.004, -0.05], [0.014, -0.074], [0.07, -0.1], [0.17, -0.122], [0.32, -0.14], [0.48, -0.138], [0.64, -0.108], [0.8, -0.064], [0.9, -0.05], [1, -0.058]],
  bottom: [[-0.004, -0.04], [0.004, -0.016], [0.05, 0.04], [0.13, 0.104], [0.24, 0.16], [0.35, 0.18], [0.5, 0.152], [0.68, 0.1], [0.84, 0.058], [1, 0.058]],
  head: 0.27, eye: [0.135, 0.03],
  mouth: [[0.002, -0.046], [0.03, -0.054], [0.055, -0.07]],
  back: ['#4a1f24', '#7c3a2a', '#b5632f', '#e0954a', '#f5c37c', '#fbe0ae'],
  bands: [-0.75, -0.45, -0.1, 0.4, 0.8], under: '#b5632f', spot: '#5e2830',
  web: ['#7c3a2a', '#f0b568', '#fbe0ae'], cheek: ['#e0954a', '#f5c37c'], lip: '#fbe0ae', iris: '#fff0c0', pupil: '#241016',
  marks: (s, _t, n, x, y) => (n.fbm(x / 5, y / 4, 51, 2) > 0.5 && s > 0.05 ? '#5e2830' : null),
  fins: [
    { on: 'belly', from: 0.33, to: 0.47, tips: [[0.46, 0.42], [0.49, 0.41], [0.5, 0.32], [0.53, 0.24], [0.55, 0.17]], rays: 6, spiny: 0.2 },
    { on: 'belly', from: 0.6, to: 0.86, tips: [[0.69, 0.165], [0.78, 0.175], [0.87, 0.145], [0.89, 0.08]], rays: 3, web: ['#7c3a2a', '#b5632f', '#e0954a'] },
    { base: [[0.985, -0.052], [0.985, 0.052]], tips: [[1.16, -0.2], [1.2, -0.165], [1.1, 0], [1.2, 0.165], [1.16, 0.2]], rays: 10, spots: true },
    { on: 'back', from: 0.66, to: 0.79, tips: [[0.74, -0.2], [0.8, -0.2], [0.84, -0.14], [0.84, -0.075]], rays: 5, spots: true },
    { on: 'back', pair: true, near: true, from: 0.5, to: 0.54, tips: [[0.565, -0.215], [0.61, -0.2], [0.62, -0.15]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.28, -0.05], [0.285, -0.09]], tips: [[0.46, -0.09], [0.45, -0.14], [0.39, -0.16]], rays: 4, flap: 0.3 },
    { root: [0.03, -0.045], to: [0.17, -0.25], thick: 0.007, fan: 0.006, rays: 1, pair: true, near: true, flap: 0.16 },
    { root: [0.03, -0.06], to: [-0.02, -0.17], thick: 0.007, fan: 0.006, rays: 1, near: true, flap: 0.12 },
  ],
}

const murrayCod: Species = {
  name: 'Murray cod',
  latin: 'Maccullochella peelii',
  cm: [45, 120], most: 180, place: 'Murray and Darling rivers, Australia', status: 'Not at risk', home: [144, -35.5], range: [[142, -34.5, 3], [146, -34.5, 3], [147, -30.5, 3.5], [150, -28.5, 2], [140, -34.5, 1.5]],
  about: 'Australia’s biggest freshwater fish. It mostly eats other fish and crayfish, but now and then it takes a bird or a reptile too.',
  source: 'https://www.fishbase.se/summary/Maccullochella-peelii.html', odds: [1, 1.4], fight: 0.85,
  px: 158, reach: 1.19, sit: 0.48, pace: 2.4, paddle: 2.2, sway: 0.06,
  top: [[0, 0.02], [0.008, -0.012], [0.05, -0.044], [0.13, -0.072], [0.21, -0.126], [0.31, -0.178], [0.45, -0.19], [0.62, -0.168], [0.78, -0.112], [0.9, -0.08], [1, -0.078]],
  bottom: [[-0.024, 0.036], [-0.018, 0.074], [0.04, 0.122], [0.14, 0.172], [0.27, 0.206], [0.42, 0.204], [0.58, 0.164], [0.76, 0.1], [0.89, 0.076], [1, 0.076]],
  head: 0.32, eye: [0.125, -0.024],
  mouth: [[-0.004, 0.034], [0.04, 0.04], [0.11, 0.052], [0.175, 0.086]],
  back: ['#24401f', '#4a7a2c', '#86a834', '#bccb4e', '#e4e184', '#fbf6cf', '#f3e3b0'],
  bands: [-0.88, -0.66, -0.36, 0.1, 0.5, 0.82], under: '#c9b878',
  web: ['#24401f', '#5c8a38', '#a4bc4a'], cheek: ['#bccb4e', '#e4e184'], lip: '#fbf6cf', iris: '#f5a83c', pupil: '#16240f',
  marks: (_s, t, n, x, y) => {
    const v = n.fbm(x / 4, y / 2.6, 61, 2) - Math.max(0, t) * 0.14
    return v > 0.47 && t < 0.62 ? (v > 0.56 ? '#24401f' : '#3a6626') : null
  },
  fins: [
    { on: 'back', from: 0.27, to: 0.64, tips: [[0.29, -0.2], [0.37, -0.238], [0.48, -0.245], [0.58, -0.226], [0.65, -0.19]], rays: 11, spiny: 0.45 },
    { on: 'back', from: 0.63, to: 0.84, tips: [[0.68, -0.245], [0.76, -0.27], [0.86, -0.235], [0.9, -0.16], [0.87, -0.085]], rays: 7 },
    { base: [[0.985, -0.074], [0.985, 0.072]], tips: [[1.07, -0.135], [1.145, -0.11], [1.18, 0], [1.145, 0.11], [1.07, 0.135]], rays: 10 },
    { on: 'belly', from: 0.64, to: 0.8, tips: [[0.71, 0.215], [0.79, 0.23], [0.87, 0.185], [0.86, 0.09]], rays: 6 },
    { on: 'belly', pair: true, near: true, from: 0.24, to: 0.28, tips: [[0.36, 0.325], [0.375, 0.322], [0.345, 0.25], [0.37, 0.23]], rays: 3, late: 1, web: ['#c9b878', '#fbf6cf', '#fffdf0'] },
    { pair: true, near: true, base: [[0.335, 0.05], [0.335, 0.105]], tips: [[0.42, 0.01], [0.485, 0.045], [0.485, 0.11], [0.42, 0.15]], rays: 5, web: ['#4a7a2c', '#bccb4e', '#e4e184'], flap: 0.3 },
  ],
}

const barramundi: Species = {
  name: 'Barramundi',
  latin: 'Lates calcarifer',
  cm: [50, 120], most: 200, place: 'Coasts and rivers from India to Australia', status: 'Not at risk', home: [133, -13.5], range: [[134, -14, 5], [143, -14, 4], [143, -8, 3], [104, 10, 6], [84, 17, 6], [116, 0, 6]],
  about: 'Almost all of them start life as males. After a few years most turn into females, so nearly every really big one is female.',
  source: 'https://www.fishbase.se/summary/Lates-calcarifer.html', odds: [2, 2.6], fight: 0.9,
  px: 164, reach: 1.18, sit: 0.53, pace: 4.2, paddle: 3, sway: 0.07,
  top: [[0.012, -0.002], [0.026, -0.02], [0.08, -0.042], [0.15, -0.056], [0.22, -0.092], [0.32, -0.148], [0.44, -0.16], [0.62, -0.128], [0.8, -0.07], [0.91, -0.05], [1, -0.056]],
  bottom: [[-0.022, 0.006], [-0.006, 0.028], [0.06, 0.058], [0.16, 0.09], [0.3, 0.122], [0.46, 0.13], [0.64, 0.106], [0.8, 0.06], [0.91, 0.046], [1, 0.054]],
  head: 0.275, eye: [0.108, -0.02],
  mouth: [[-0.014, 0.002], [0.04, 0.012], [0.085, 0.026], [0.125, 0.05]],
  back: ['#4a3414', '#8a6420', '#c8962c', '#ecc44c', '#f8e490', '#fdf7d6', '#e6d2a0'], scale: 5,
  bands: [-0.85, -0.65, -0.4, -0.1, 0.3, 0.75], under: '#c29a58',
  web: ['#3a2a1c', '#6e5020', '#e0a834'], cheek: ['#f8e490', '#fdf7d6'], lip: '#fdf7d6', iris: '#ff5f7a', pupil: '#2a1420',
  fins: [
    { on: 'back', from: 0.36, to: 0.58, tips: [[0.385, -0.23], [0.425, -0.305], [0.47, -0.28], [0.52, -0.2], [0.59, -0.14]], rays: 6, spiny: 0.4 },
    { on: 'back', from: 0.6, to: 0.78, tips: [[0.67, -0.215], [0.76, -0.22], [0.83, -0.18], [0.84, -0.12], [0.81, -0.07]], rays: 7 },
    { base: [[0.985, -0.052], [0.985, 0.052]], tips: [[1.1, -0.13], [1.16, -0.1], [1.18, 0], [1.16, 0.1], [1.1, 0.13]], rays: 9 },
    { on: 'belly', from: 0.68, to: 0.8, tips: [[0.74, 0.17], [0.81, 0.175], [0.86, 0.135], [0.84, 0.07]], rays: 5 },
    { on: 'belly', pair: true, near: true, from: 0.33, to: 0.37, tips: [[0.405, 0.225], [0.45, 0.215], [0.455, 0.16]], rays: 4, late: 1, web: ['#8a6420', '#ecc44c', '#f8e490'] },
    { pair: true, near: true, base: [[0.29, 0.03], [0.295, 0.066]], tips: [[0.4, 0.02], [0.43, 0.045], [0.41, 0.085], [0.36, 0.095]], rays: 4, web: ['#8a6420', '#ecc44c', '#f8e490'], flap: 0.32 },
  ],
}

const australianLungfish: Species = {
  name: 'Australian lungfish',
  latin: 'Neoceratodus forsteri',
  cm: [80, 130], most: 170, place: 'Burnett and Mary rivers, Queensland', status: 'Endangered', home: [151.8, -25.3], range: [[151.8, -25.4, 1.4]],
  about: 'One called Methuselah has lived in a San Francisco aquarium since 1938. She likes belly rubs and fresh figs.',
  source: 'https://www.fishbase.se/summary/Neoceratodus-forsteri.html', odds: [0.2, 0.5], fight: 0.5,
  px: 172, end: 1.06, reach: 1.12, sit: 0.49, pace: 1.8, paddle: 1.7, sway: 0.07,
  top: [[0, 0.012], [0.008, -0.01], [0.05, -0.034], [0.13, -0.066], [0.24, -0.108], [0.4, -0.122], [0.58, -0.1], [0.76, -0.058], [0.92, -0.022], [1.06, -0.003]],
  bottom: [[0, 0.02], [0.008, 0.04], [0.05, 0.06], [0.14, 0.086], [0.28, 0.118], [0.42, 0.122], [0.58, 0.098], [0.76, 0.056], [0.92, 0.022], [1.06, 0.004]],
  head: 0.235, eye: [0.105, 0.002],
  mouth: [[0.002, 0.022], [0.03, 0.03], [0.07, 0.036], [0.1, 0.05]],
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
    { on: 'back', from: 0.5, to: 1.05, tips: [[0.57, -0.142], [0.68, -0.168], [0.82, -0.15], [0.97, -0.09], [1.1, -0.004]], rays: 18 },
    { on: 'belly', from: 0.7, to: 1.05, tips: [[0.75, 0.115], [0.84, 0.132], [0.97, 0.086], [1.1, 0.006]], rays: 12 },
    { root: [0.62, 0.07], to: [0.7, 0.135], thick: 0.026, fan: 0.105, rays: 6, pair: true, near: true, flap: 0.34, late: 3.1 },
    { root: [0.26, 0.06], to: [0.35, 0.13], thick: 0.03, fan: 0.15, rays: 5, pair: true, near: true, flap: 0.36 },
  ],
}

export const southern: Species[] = [nilePerch, tigerfish, elephantnose, marbledLungfish, nileTilapia, frontosa, upsideDownCatfish, murrayCod, barramundi, australianLungfish]
