/** Fish of Asian rivers and lakes. */

import type { Species } from '../fish'

const koi: Species = {
  name: 'Koi',
  latin: 'Cyprinus rubrofuscus',
  cm: [35, 75], most: 97, place: 'Bred in Japan, from carp of East Asia', status: 'Not at risk', home: [138.8, 37.3], range: [[114, 29, 7], [117, 36, 5], [108, 23, 4], [128, 47, 6], [105, 20, 3]],
  about: 'It is a carp bred for its colours, starting in Niigata in Japan about 200 years ago. Its full Japanese name, nishikigoi, means brocaded carp.',
  source: 'https://www.fishbase.se/summary/Cyprinus-rubrofuscus.html', odds: [2, 1], fight: 0.5,
  px: 160, reach: 1.21, sit: 0.52, pace: 3, paddle: 2.6, sway: 0.07,
  top: [[0, 0.012], [0.008, -0.014], [0.05, -0.06], [0.14, -0.116], [0.26, -0.158], [0.38, -0.176], [0.5, -0.168], [0.62, -0.146], [0.76, -0.094], [0.9, -0.062], [1, -0.06]],
  bottom: [[0, 0.026], [0.012, 0.042], [0.06, 0.06], [0.16, 0.082], [0.3, 0.104], [0.48, 0.12], [0.66, 0.1], [0.82, 0.068], [0.91, 0.06], [1, 0.06]],
  head: 0.235, eye: [0.1, -0.056],
  mouth: [[-0.002, 0.03], [0.02, 0.038], [0.04, 0.054]],
  back: ['#7c2f3c', '#e0a596', '#f8dcc8', '#fff3e0', '#fffaf0', '#f3d3d6'],
  bands: [-0.97, -0.86, -0.45, 0.3, 0.82], under: '#d79aa6',
  web: ['#f08a5c', '#fff0dc', '#f8d2bc'], cheek: ['#fff3e0', '#f8dcc8'], lip: '#fff3e0', iris: '#f2b23e', pupil: '#2b1630',
  marks: (s, t, n, x, y) => {
    const ragged = (n.fbm(x / 7, y / 5, 21, 2) - 0.5) * 0.12,
      red = [[0.12, 0.085, -0.05], [0.4, 0.15, 0.45], [0.73, 0.1, 0.3]].some(([at, wide, low]) => Math.abs(s - at + ragged) < wide && t < low + ragged * 5),
      ink = n.fbm(s * 8, t * 1.3, 34, 2) > 0.6 && s > 0.26 && t < 0.4
    if (ink) return '#33203c'
    return red ? (t < -0.6 ? '#b5232e' : n.n(x / 6, y / 2, 14) > 0.72 ? '#f7693f' : '#e23b32') : null
  },
  fins: [
    { on: 'back', from: 0.42, to: 0.74, tips: [[0.45, -0.28], [0.49, -0.296], [0.56, -0.256], [0.65, -0.22], [0.74, -0.186], [0.79, -0.13]], rays: 11 },
    { on: 'belly', from: 0.74, to: 0.82, tips: [[0.8, 0.19], [0.86, 0.185], [0.9, 0.1]], rays: 5 },
    { base: [[0.985, -0.058], [0.985, 0.058]], tips: [[1.16, -0.19], [1.23, -0.175], [1.19, -0.08], [1.09, 0], [1.19, 0.08], [1.23, 0.175], [1.16, 0.19]], rays: 10 },
    { base: [[0.03, 0.055], [0.04, 0.06]], tips: [[0.032, 0.105], [0.044, 0.11]], rays: 1, web: ['#f08a5c', '#f08a5c', '#f08a5c'] },
    { on: 'belly', pair: true, near: true, from: 0.47, to: 0.52, tips: [[0.55, 0.185], [0.62, 0.185], [0.65, 0.14]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.25, 0.07], [0.26, 0.1]], tips: [[0.36, 0.095], [0.44, 0.125], [0.42, 0.155], [0.33, 0.15]], rays: 5, flap: 0.32 },
  ],
}

const fighter: Species = {
  name: 'Siamese fighting fish',
  latin: 'Betta splendens',
  cm: [4, 6], most: 6.5, place: 'Ponds and rice fields of Thailand', status: 'Vulnerable', home: [100.3, 14.5], range: [[100.4, 14.8, 3], [103, 14.5, 3], [105, 12.5, 2.5]],
  about: 'The father looks after the eggs, in a raft of bubbles he blows at the surface. If an egg drops out, he catches it in his mouth and puts it back.',
  source: 'https://www.fishbase.se/summary/Betta-splendens.html', odds: [1, 0.5], fight: 0.1,
  px: 52, reach: 1.86, sit: 0.5, pace: 3.4, paddle: 2.2, sway: 0.05,
  top: [[0, -0.01], [0.012, -0.04], [0.05, -0.07], [0.1, -0.09], [0.2, -0.13], [0.35, -0.158], [0.5, -0.168], [0.62, -0.162], [0.8, -0.13], [1, -0.1]],
  bottom: [[0, 0.004], [0.014, 0.03], [0.05, 0.06], [0.1, 0.09], [0.2, 0.13], [0.32, 0.15], [0.5, 0.16], [0.7, 0.14], [0.86, 0.115], [1, 0.1]],
  head: 0.25, eye: [0.1, -0.012],
  mouth: [[0, -0.006], [0.02, 0], [0.034, 0.012]],
  back: ['#1c1a52', '#2438a0', '#2166d0', '#22a0d8', '#5fd6d6', '#3a58c4'], scale: 5,
  bands: [-0.75, -0.35, 0.15, 0.5, 0.8], under: '#2438a0',
  web: ['#a3123f', '#e6263f', '#3f6fe0'], cheek: ['#e0213f', '#2166d0'], lip: '#5fd6d6', iris: '#ffd24a', pupil: '#14123a',
  fins: [
    { base: [[0.95, -0.1], [0.95, 0.1]], tips: [[1.3, -0.92], [1.52, -0.82], [1.72, -0.6], [1.82, -0.3], [1.85, 0], [1.8, 0.36], [1.74, 0.72], [1.56, 0.9], [1.34, 0.97]], rays: 17, spiny: 0.14, flap: 0.14 },
    { on: 'back', from: 0.66, to: 0.95, tips: [[0.76, -0.42], [0.86, -0.66], [0.98, -0.84], [1.14, -0.93], [1.3, -0.94], [1.34, -0.66], [1.12, -0.2]], rays: 11, spiny: 0.14, flap: 0.12 },
    { on: 'belly', from: 0.4, to: 0.93, tips: [[0.52, 0.42], [0.66, 0.68], [0.84, 0.82], [1.04, 0.92], [1.24, 0.98], [1.4, 0.92], [1.26, 0.4]], rays: 15, spiny: 0.14, flap: 0.12, late: 1 },
    { on: 'belly', pair: true, near: true, from: 0.3, to: 0.34, tips: [[0.6, 0.7], [0.66, 0.74], [0.5, 0.36]], rays: 2, web: ['#a5183c', '#e0213f', '#ff5a4a'] },
    { pair: true, near: true, base: [[0.27, 0.02], [0.28, 0.075]], tips: [[0.39, -0.01], [0.44, 0.04], [0.42, 0.1], [0.36, 0.12]], rays: 4, web: ['#a5183c', '#ff5a4a', '#ff9a70'], flap: 0.42 },
  ],
}

const arowana: Species = {
  name: 'Asian arowana',
  latin: 'Scleropages formosus',
  cm: [40, 80], most: 90, place: 'Blackwater rivers of Southeast Asia', status: 'Endangered', home: [112, 0.5], range: [[112, 0, 3.5], [103, -1, 3], [102.5, 4, 2.2], [99, 12, 1.6], [103, 12, 1.4]],
  about: 'The father carries the eggs and then the young in his mouth until they can swim. Farmed ones are sold with a microchip inside, to prove they were not taken from the wild.',
  source: 'https://www.fishbase.se/summary/Scleropages-formosus.html', odds: [0.3, 0.5], fight: 0.7,
  px: 168, reach: 1.16, sit: 0.5, pace: 2.8, paddle: 2.2, sway: 0.09,
  top: [[0, -0.06], [0.01, -0.068], [0.1, -0.088], [0.2, -0.118], [0.36, -0.148], [0.55, -0.158], [0.72, -0.14], [0.88, -0.09], [1, -0.05]],
  bottom: [[-0.014, -0.06], [0.002, -0.032], [0.05, 0.006], [0.12, 0.066], [0.2, 0.1], [0.4, 0.126], [0.58, 0.134], [0.76, 0.098], [0.9, 0.06], [1, 0.05]],
  head: 0.215, eye: [0.076, -0.046],
  mouth: [[-0.012, -0.056], [0.03, -0.022], [0.065, 0.01], [0.09, 0.036]],
  back: ['#4a1230', '#8f1a35', '#d42a34', '#f4583a', '#ffa14e', '#ffd88a'],
  bands: [-0.78, -0.45, 0.1, 0.55, 0.85], under: '#e08a5a',
  web: ['#8f1a35', '#d42a34', '#f4583a'], cheek: ['#ffc25e', '#f4583a'], lip: '#ffd88a', iris: '#ffd24a', pupil: '#240c22',
  marks: (s, t, _n, x, y) => {
    const row = Math.floor(y / 6),
      v = y / 6 - row - 0.5,
      across = x / 12 + (row & 1) * 0.5 + v * v * 1.1,
      along = across - Math.floor(across)
    if (s < 0.235 || s > 0.96 || Math.abs(t) > 0.82) return null
    if (along > 0.82) return t < -0.45 ? '#e8743a' : '#ffd06a'
    return along < 0.16 || t < -0.6 ? '#8f1a35' : t < 0.35 ? '#d42a34' : '#f4583a'
  },
  fins: [
    { on: 'back', from: 0.72, to: 0.93, tips: [[0.79, -0.17], [0.87, -0.182], [0.95, -0.162], [1.01, -0.11], [0.98, -0.058]], rays: 8 },
    { on: 'belly', from: 0.6, to: 0.93, tips: [[0.66, 0.16], [0.76, 0.185], [0.84, 0.19], [0.94, 0.158], [0.99, 0.1], [0.98, 0.062]], rays: 10 },
    { base: [[0.985, -0.044], [0.985, 0.044]], tips: [[1.03, -0.088], [1.09, -0.082], [1.135, -0.04], [1.15, 0.01], [1.135, 0.06], [1.08, 0.1], [1.02, 0.112]], rays: 9 },
    { base: [[-0.008, -0.05], [-0.008, -0.05]], tips: [[-0.03, -0.082], [-0.03, -0.082]], rays: 1, web: ['#f4583a', '#f4583a', '#f4583a'] },
    { on: 'belly', pair: true, near: true, from: 0.55, to: 0.58, tips: [[0.64, 0.18], [0.67, 0.175], [0.64, 0.148]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.22, 0.062], [0.225, 0.092]], tips: [[0.44, 0.104], [0.52, 0.128], [0.45, 0.155], [0.32, 0.142]], rays: 5, flap: 0.28 },
  ],
}

const grassCarp: Species = {
  name: 'Grass carp',
  latin: 'Ctenopharyngodon idella',
  cm: [50, 105], most: 150, place: 'Rivers of China and the Amur', status: 'Not at risk', home: [113, 30], range: [[113, 29, 6], [118, 33, 4.5], [110, 24, 4], [128, 47, 6], [135, 49, 4]],
  about: 'It grazes on water plants, and can eat up to three times its own weight in a day. People put it in ponds and canals to keep the weeds down.',
  source: 'https://www.fishbase.se/summary/Ctenopharyngodon-idella.html', odds: [3, 1.5], fight: 0.8,
  px: 164, reach: 1.21, sit: 0.5, pace: 3.4, paddle: 2.8, sway: 0.08,
  top: [[0, -0.004], [0.006, -0.03], [0.03, -0.058], [0.09, -0.088], [0.2, -0.116], [0.36, -0.13], [0.52, -0.132], [0.68, -0.114], [0.84, -0.084], [0.93, -0.07], [1, -0.066]],
  bottom: [[0, 0.01], [0.008, 0.034], [0.04, 0.06], [0.12, 0.084], [0.3, 0.108], [0.5, 0.11], [0.68, 0.096], [0.84, 0.07], [0.93, 0.062], [1, 0.066]],
  head: 0.2, eye: [0.07, -0.006],
  mouth: [[0.002, 0.008], [0.02, 0.014], [0.036, 0.022]],
  back: ['#2c4420', '#5c842a', '#a8b636', '#e6cc4a', '#f8e284', '#fff6d0'],
  bands: [-0.72, -0.4, 0.05, 0.45, 0.8], under: '#c9ad62',
  web: ['#3f6426', '#8aa032', '#e0c44e'], cheek: ['#f8da62', '#a8b636'], lip: '#fdf4cc', iris: '#f2b23e', pupil: '#20260f',
  marks: (s, t, _n, x, y) => {
    const row = Math.floor(y / 4),
      v = y / 4 - row - 0.5,
      across = x / 8 + (row & 1) * 0.5 + v * v * 1.2,
      edge = s > 0.22 && s < 0.97 && Math.abs(t) < 0.78 && across - Math.floor(across) > 0.86
    return edge ? (t < -0.35 ? '#2c4420' : t < 0.2 ? '#5c842a' : '#c09a34') : null
  },
  fins: [
    { on: 'back', from: 0.5, to: 0.6, tips: [[0.55, -0.235], [0.595, -0.236], [0.635, -0.18], [0.65, -0.12]], rays: 6 },
    { on: 'belly', from: 0.79, to: 0.86, tips: [[0.85, 0.155], [0.89, 0.15], [0.93, 0.09]], rays: 5 },
    { base: [[0.985, -0.064], [0.985, 0.064]], tips: [[1.15, -0.15], [1.2, -0.14], [1.15, -0.065], [1.08, 0], [1.15, 0.065], [1.2, 0.14], [1.15, 0.155]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.54, to: 0.58, tips: [[0.6, 0.162], [0.635, 0.158], [0.645, 0.125]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.215, 0.052], [0.22, 0.082]], tips: [[0.335, 0.08], [0.365, 0.11], [0.335, 0.14], [0.29, 0.14]], rays: 4, flap: 0.3 },
  ],
}

const highFin: Species = {
  name: 'Chinese high-fin banded shark',
  latin: 'Myxocyprinus asiaticus',
  cm: [14, 55], most: 68, place: 'Yangtze River, China', status: 'Vulnerable', home: [106.5, 29.6], range: [[105, 29, 2.2], [108.5, 30.5, 2], [112, 30, 2.2], [116, 30.3, 2], [119, 32, 1.6]],
  about: 'Pet shops call it a shark, though it belongs to a family of fish called suckers. The tall fin and stripes are for the young, and grown males turn red.',
  source: 'https://www.fishbase.se/summary/Myxocyprinus-asiaticus.html', odds: [0.5, 0.4], fight: 0.3,
  px: 108, reach: 1.32, sit: 0.7, pace: 2.8, paddle: 2.6, sway: 0.055,
  top: [[0, 0.03], [0.01, -0.02], [0.03, -0.075], [0.06, -0.135], [0.1, -0.19], [0.2, -0.24], [0.3, -0.278], [0.4, -0.296], [0.55, -0.25], [0.7, -0.18], [0.85, -0.104], [0.95, -0.066], [1, -0.058]],
  bottom: [[0, 0.03], [0.015, 0.062], [0.08, 0.078], [0.2, 0.088], [0.35, 0.095], [0.5, 0.102], [0.66, 0.084], [0.8, 0.058], [0.9, 0.044], [1, 0.048]],
  head: 0.27, eye: [0.15, -0.12],
  mouth: [[0.008, 0.05], [0.03, 0.056], [0.05, 0.066]],
  back: ['#3b1f33', '#b9744e', '#eab978', '#fbe0a8', '#fff2d2', '#f3bfae'],
  bands: [-0.9, -0.65, -0.1, 0.4, 0.75], under: '#c98d8f',
  web: ['#3b1f33', '#6e3a48', '#a4604e'], cheek: ['#fbe0a8', '#eab978'], lip: '#f3bfae', iris: '#f0853a', pupil: '#21101f',
  marks: (s, t, n, x, y) => {
    const lean = s - t * 0.035 + (n.fbm(x / 6, y / 5, 21, 2) - 0.5) * 0.05,
      band = Math.abs(lean - 0.35) < 0.06 || Math.abs(lean - 0.575) < 0.07 || Math.abs(lean - 0.86) < 0.1
    if (band) return n.n(x / 4, y / 2.5, 14) > 0.8 ? '#6e3a48' : '#472539'
    return s < 0.27 && t < 0.2 && n.n(x / 2, y / 2, 15) > 0.78 ? '#b9744e' : null
  },
  fins: [
    { on: 'back', from: 0.68, to: 0.97, tips: [[0.7, -0.48], [0.71, -0.38], [0.78, -0.3], [0.89, -0.19], [0.97, -0.11], [0.99, -0.07]], rays: 9, web: ['#472539', '#b9744e', '#eab978'], flap: 0.1 },
    { on: 'back', from: 0.4, to: 0.68, tips: [[0.44, -0.46], [0.48, -0.63], [0.56, -0.7], [0.66, -0.69], [0.73, -0.6], [0.71, -0.48]], rays: 8, flap: 0.1 },
    { on: 'belly', from: 0.76, to: 0.84, tips: [[0.82, 0.2], [0.88, 0.26], [0.91, 0.235], [0.9, 0.1]], rays: 5 },
    { base: [[0.985, -0.046], [0.985, 0.046]], tips: [[1.1, -0.11], [1.31, -0.15], [1.24, -0.07], [1.12, 0], [1.2, 0.12], [1.25, 0.25], [1.08, 0.13]], rays: 9, web: ['#6e3a48', '#eab978', '#fbe0a8'] },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.58, tips: [[0.54, 0.19], [0.6, 0.24], [0.68, 0.23], [0.74, 0.1]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.27, 0.06], [0.28, 0.09]], tips: [[0.39, 0.1], [0.47, 0.13], [0.44, 0.165], [0.35, 0.155]], rays: 5, flap: 0.32 },
  ],
}

const snakehead: Species = {
  name: 'Northern snakehead',
  latin: 'Channa argus',
  cm: [35, 80], most: 100, place: 'Rivers and swamps of China and the Amur', status: 'Not at risk', home: [117, 33], range: [[114, 30, 6], [118, 36, 5], [111, 24, 3.5], [125, 44, 5], [133, 48, 4.5]],
  about: 'It breathes air, and drowns if it cannot reach the surface. Kept cool and damp, it can last three or four days out of the water.',
  source: 'https://www.fishbase.se/summary/Channa-argus.html', odds: [2, 2.5], fight: 0.85,
  px: 176, reach: 1.16, sit: 0.5, pace: 3, paddle: 2.6, sway: 0.12,
  top: [[0, 0.002], [0.006, -0.014], [0.035, -0.028], [0.1, -0.042], [0.2, -0.058], [0.34, -0.074], [0.54, -0.08], [0.76, -0.078], [0.9, -0.07], [1, -0.062]],
  bottom: [[-0.01, 0.012], [-0.002, 0.026], [0.04, 0.04], [0.12, 0.054], [0.24, 0.064], [0.4, 0.07], [0.6, 0.07], [0.78, 0.066], [0.9, 0.062], [1, 0.062]],
  head: 0.3, eye: [0.052, -0.016],
  mouth: [[-0.01, 0.008], [0.035, 0.016], [0.075, 0.026], [0.105, 0.036]],
  back: ['#33240f', '#6b4a1c', '#a8762a', '#d6a543', '#efce78', '#fbeab6'],
  bands: [-0.75, -0.35, 0.15, 0.5, 0.8], under: '#c9995a',
  web: ['#3d2a18', '#7d5524', '#a8762a'], cheek: ['#d6a543', '#8a5a22'], lip: '#fbeab6', iris: '#f0653a', pupil: '#1c1208',
  marks: (s, t, n, x, y) => {
    const ragged = n.fbm(x / 6, y / 4, 21, 2) - 0.5,
      turn = s * 8 + Math.abs(t + 0.1) * 0.5 + ragged * 1.1,
      across = turn - Math.floor(turn),
      bar = across < 0.5 - Math.max(0, t) * 0.3 && t < 0.62 + ragged,
      fleck = Math.abs(across - 0.76) < 0.1 && Math.abs(t - 0.3) < 0.3 + ragged,
      streak = Math.abs(t + 0.1 - s * 0.6) < 0.14
    if (s < 0.3) return streak ? '#3d2410' : null
    return bar || fleck ? (n.n(x / 4, y / 2, 14) > 0.82 ? '#6b4a1c' : '#422711') : null
  },
  fins: [
    { on: 'back', from: 0.36, to: 0.95, tips: [[0.38, -0.115], [0.46, -0.13], [0.6, -0.136], [0.8, -0.134], [0.94, -0.12], [1, -0.085]], rays: 24, spiny: 0.16 },
    { on: 'belly', from: 0.5, to: 0.95, tips: [[0.52, 0.105], [0.62, 0.122], [0.8, 0.125], [0.93, 0.115], [0.99, 0.08]], rays: 17, spiny: 0.16 },
    { base: [[0.985, -0.06], [0.985, 0.06]], tips: [[1.03, -0.1], [1.08, -0.11], [1.13, -0.08], [1.16, 0], [1.13, 0.08], [1.08, 0.11], [1.03, 0.1]], rays: 7 },
    { on: 'belly', pair: true, near: true, from: 0.36, to: 0.385, tips: [[0.43, 0.15], [0.45, 0.145], [0.44, 0.1]], rays: 3, late: 1, web: ['#a8762a', '#efce78', '#d6a543'] },
    { pair: true, near: true, base: [[0.31, 0.016], [0.315, 0.05]], tips: [[0.39, 0.004], [0.43, 0.034], [0.415, 0.07], [0.37, 0.078]], rays: 5, web: ['#7a3a1c', '#d8752e', '#efa24a'], flap: 0.34 },
  ],
}

const cherrySalmon: Species = {
  name: 'Cherry salmon',
  latin: 'Oncorhynchus masou',
  cm: [30, 62], most: 79, place: 'Rivers and coasts around the Sea of Japan', status: 'Not at risk', home: [141.5, 43.2], range: [[142.5, 43.5, 2.6], [140, 39, 2.4], [136.5, 46, 3.5], [143, 49, 2.8], [156, 53, 2.6], [129, 38, 1.8]],
  about: 'Some swim out to sea and come home to breed. Others spend their whole lives in mountain streams, where they stay small and keep their baby spots.',
  source: 'https://www.fishbase.se/summary/Oncorhynchus-masou.html', odds: [2, 1], fight: 0.75,
  px: 166, reach: 1.18, sit: 0.52, pace: 4.6, paddle: 3.2, sway: 0.08,
  top: [[-0.01, 0.012], [0, -0.002], [0.04, -0.024], [0.1, -0.042], [0.2, -0.064], [0.3, -0.08], [0.45, -0.096], [0.6, -0.09], [0.75, -0.068], [0.9, -0.052], [1, -0.044]],
  bottom: [[-0.016, 0.016], [0, 0.03], [0.04, 0.044], [0.1, 0.056], [0.2, 0.09], [0.3, 0.122], [0.45, 0.145], [0.55, 0.142], [0.62, 0.12], [0.7, 0.072], [0.8, 0.05], [0.9, 0.042], [1, 0.04]],
  head: 0.22, eye: [0.07, -0.008],
  mouth: [[-0.014, 0.016], [0.02, 0.022], [0.05, 0.034], [0.085, 0.052]],
  back: ['#1f3a38', '#3d6b4c', '#7f9c5e', '#f0a8a0', '#ffd0c4', '#ffe6da'],
  bands: [-0.75, -0.5, -0.3, 0.2, 0.72], under: '#d98a98',
  web: ['#8a2348', '#e0567a', '#f7a3a8'], cheek: ['#f28a90', '#7f9c5e'], lip: '#ffd0c4', iris: '#f2c14e', pupil: '#1a1f2e',
  marks: (s, t, n, x, y) => {
    if (t < -0.35 && s > 0.05 && n.n(Math.floor(x / 2) * 1.7, Math.floor(y / 2) * 1.7, 15) > 0.7) return '#14262a'
    const turn = s * 9 + (n.fbm(x / 7, y / 4, 21, 2) - 0.5) * 0.7,
      flame = s > 0.27 && t > -0.42 && t < 0.78 && turn - Math.floor(turn) < 0.56 - Math.abs(t - 0.1) * 0.22
    return flame ? (n.n(x / 4, y / 2, 14) > 0.72 ? '#f0567a' : '#c4204e') : null
  },
  fins: [
    { on: 'back', from: 0.5, to: 0.6, tips: [[0.54, -0.158], [0.575, -0.172], [0.61, -0.148], [0.635, -0.1]], rays: 7, web: ['#3d6b4c', '#7f9c5e', '#e0567a'] },
    { on: 'back', from: 0.82, to: 0.85, tips: [[0.855, -0.088], [0.88, -0.084], [0.875, -0.058]], rays: 2, web: ['#3d6b4c', '#7f9c5e', '#7f9c5e'] },
    { on: 'belly', from: 0.71, to: 0.8, tips: [[0.78, 0.128], [0.83, 0.124], [0.86, 0.076]], rays: 6 },
    { base: [[0.985, -0.042], [0.985, 0.04]], tips: [[1.12, -0.14], [1.15, -0.13], [1.12, -0.05], [1.1, 0], [1.12, 0.05], [1.15, 0.115], [1.12, 0.125]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.55, to: 0.58, tips: [[0.62, 0.215], [0.645, 0.205], [0.65, 0.165]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.18, 0.07], [0.19, 0.095]], tips: [[0.29, 0.105], [0.33, 0.128], [0.3, 0.145], [0.25, 0.14]], rays: 4, flap: 0.3 },
  ],
}

const ayu: Species = {
  name: 'Ayu',
  latin: 'Plecoglossus altivelis',
  cm: [12, 28], most: 70, place: 'Clear rivers of Japan, Korea and China', status: 'Too little known', home: [136.8, 35.6], range: [[132.5, 33.8, 2.4], [136.5, 35.5, 2.4], [140, 38.5, 2.4], [128, 36, 2], [120, 28, 2.4], [109, 21.6, 1.4]],
  about: 'People say it smells of cucumber or melon. It guards its patch of river so fiercely that anglers lower in a live ayu, and hook the one that attacks it.',
  source: 'https://www.fishbase.se/summary/Plecoglossus-altivelis.html', odds: [3, 1], fight: 0.35,
  px: 158, reach: 1.19, sit: 0.57, pace: 5.4, paddle: 3.6, sway: 0.08,
  top: [[0, -0.004], [0.006, -0.018], [0.05, -0.038], [0.14, -0.066], [0.3, -0.086], [0.46, -0.09], [0.64, -0.078], [0.82, -0.05], [0.92, -0.04], [1, -0.042]],
  bottom: [[0, 0.012], [0.01, 0.03], [0.05, 0.05], [0.14, 0.078], [0.3, 0.104], [0.48, 0.112], [0.66, 0.098], [0.82, 0.068], [0.92, 0.048], [1, 0.042]],
  head: 0.15, eye: [0.045, -0.012],
  mouth: [[0, 0.006], [0.03, 0.012], [0.06, 0.024]],
  back: ['#2c4a2a', '#5f8a34', '#a3b83e', '#dcd65c', '#f7efa8', '#fffbe0'],
  bands: [-0.7, -0.38, 0, 0.35, 0.7], under: '#d8b45c',
  web: ['#c2641e', '#f59a2e', '#ffd24a'], cheek: ['#f7e27a', '#a3b83e'], lip: '#fffbe0', iris: '#ffd24a', pupil: '#1c2a18',
  marks: (s, t) => (((s - 0.25) / 0.042) ** 2 + ((t + 0.05) / 0.4) ** 2 < 1 ? '#ffb31e' : null),
  fins: [
    { on: 'back', from: 0.46, to: 0.58, tips: [[0.49, -0.25], [0.54, -0.295], [0.61, -0.29], [0.665, -0.225], [0.675, -0.145], [0.64, -0.098]], rays: 8 },
    { on: 'back', from: 0.83, to: 0.86, tips: [[0.875, -0.08], [0.905, -0.076], [0.9, -0.054]], rays: 2, web: ['#f59a2e', '#f2622e', '#f2622e'] },
    { on: 'belly', from: 0.7, to: 0.84, tips: [[0.73, 0.15], [0.78, 0.155], [0.84, 0.112], [0.9, 0.072]], rays: 9 },
    { base: [[0.985, -0.038], [0.985, 0.038]], tips: [[1.12, -0.125], [1.145, -0.1], [1.09, -0.03], [1.08, 0], [1.09, 0.03], [1.145, 0.1], [1.12, 0.125]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.45, to: 0.49, tips: [[0.52, 0.16], [0.565, 0.158], [0.585, 0.125]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.16, 0.052], [0.165, 0.074]], tips: [[0.26, 0.084], [0.3, 0.104], [0.28, 0.118], [0.23, 0.11]], rays: 4, flap: 0.3 },
  ],
}

const giantCatfish: Species = {
  name: 'Mekong giant catfish',
  latin: 'Pangasianodon gigas',
  cm: [130, 250], most: 300, place: 'Mekong River, Southeast Asia', status: 'Critically endangered', home: [104.8, 16.5], range: [[105, 12, 1.8], [105.5, 15, 1.6], [104.5, 17.5, 1.5], [101.8, 18.5, 1.6], [100.5, 20.2, 1.2]],
  about: 'This giant has no teeth and lives mostly on algae. It grows about as fast as any fish alive, and can pass 150 kilos in six years.',
  source: 'https://www.fishbase.se/summary/Pangasianodon-gigas.html', odds: [0.3, 0.4], fight: 1,
  px: 166, reach: 1.21, sit: 0.53, pace: 2.2, paddle: 1.9, sway: 0.07,
  top: [[-0.006, 0.03], [0, 0.012], [0.03, -0.012], [0.1, -0.048], [0.2, -0.088], [0.32, -0.116], [0.42, -0.124], [0.56, -0.108], [0.72, -0.072], [0.86, -0.044], [1, -0.038]],
  bottom: [[-0.006, 0.042], [0.004, 0.058], [0.04, 0.072], [0.12, 0.088], [0.26, 0.106], [0.42, 0.11], [0.56, 0.096], [0.72, 0.066], [0.86, 0.042], [1, 0.038]],
  head: 0.25, eye: [0.11, 0.062],
  mouth: [[-0.004, 0.046], [0.03, 0.05], [0.064, 0.058]],
  back: ['#2b2350', '#46408c', '#6a6cc0', '#9aa4e0', '#d8c8ee', '#fbdcd8'],
  bands: [-0.62, -0.2, 0.15, 0.4, 0.68], under: '#c490b8',
  web: ['#2b2350', '#46408c', '#7a6cc0'], cheek: ['#b0a8e4', '#6a6cc0'], lip: '#fbdcd8', iris: '#f2c14e', pupil: '#17122e',
  fins: [
    { on: 'back', from: 0.4, to: 0.48, tips: [[0.5, -0.27], [0.53, -0.29], [0.53, -0.21], [0.56, -0.135]], rays: 4 },
    { on: 'back', from: 0.78, to: 0.82, tips: [[0.85, -0.11], [0.885, -0.1], [0.87, -0.068]], rays: 2 },
    { on: 'belly', from: 0.56, to: 0.86, tips: [[0.6, 0.18], [0.66, 0.19], [0.76, 0.14], [0.88, 0.07]], rays: 10 },
    { base: [[0.985, -0.038], [0.985, 0.038]], tips: [[1.12, -0.19], [1.2, -0.21], [1.12, -0.09], [1.05, 0], [1.12, 0.09], [1.2, 0.205], [1.12, 0.18]], rays: 9 },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.53, tips: [[0.6, 0.21], [0.63, 0.215], [0.62, 0.155]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.27, 0.07], [0.28, 0.098]], tips: [[0.4, 0.12], [0.46, 0.15], [0.4, 0.165], [0.33, 0.14]], rays: 4, flap: 0.28 },
  ],
}

const goldfish: Species = {
  name: 'Goldfish',
  latin: 'Carassius auratus',
  cm: [8, 22], most: 48, place: 'Bred in China from a wild carp', status: 'Not at risk', home: [120, 30], range: [[115, 29, 7], [118, 36, 5], [110, 24, 4], [136, 35.5, 2.5]],
  about: 'This is a fantail, bred to have two tails side by side. A goldfish called Tish, won at a British fair in 1956, lived to be 43.',
  source: 'https://www.fishbase.se/summary/Carassius-auratus.html', odds: [2, 1], fight: 0.1,
  px: 96, reach: 1.64, sit: 0.5, pace: 3.6, paddle: 3.4, sway: 0.06,
  top: [[0, 0.02], [0.006, -0.016], [0.04, -0.056], [0.1, -0.11], [0.2, -0.17], [0.33, -0.198], [0.48, -0.206], [0.62, -0.19], [0.76, -0.16], [0.9, -0.1], [1, -0.056]],
  bottom: [[0, 0.04], [0.01, 0.062], [0.05, 0.092], [0.12, 0.14], [0.2, 0.18], [0.33, 0.23], [0.5, 0.275], [0.64, 0.26], [0.78, 0.19], [0.9, 0.11], [1, 0.054]],
  head: 0.3, eye: [0.14, -0.04],
  mouth: [[0, 0.032], [0.022, 0.04], [0.036, 0.054]],
  back: ['#8c2416', '#d9481c', '#f7791f', '#ffa52e', '#ffd05a', '#ffeba8'], scale: 7,
  bands: [-0.82, -0.5, 0, 0.45, 0.8], under: '#e8944a',
  web: ['#e0561e', '#ff9a3c', '#ffd58a'], cheek: ['#ffc04a', '#f7791f'], lip: '#ffeba8', iris: '#fff0b8', pupil: '#2b1220',
  fins: [
    { on: 'back', from: 0.48, to: 0.9, tips: [[0.52, -0.45], [0.6, -0.58], [0.7, -0.575], [0.82, -0.5], [0.92, -0.36], [0.99, -0.22], [0.97, -0.12]], rays: 10, spiny: 0.1 },
    { base: [[0.95, -0.06], [0.96, 0.02]], tips: [[1.18, -0.26], [1.38, -0.32], [1.56, -0.22], [1.58, -0.12], [1.46, -0.04], [1.3, 0.02], [1.1, 0.06]], rays: 9, flap: 0.14 },
    { on: 'belly', pair: true, from: 0.76, to: 0.84, tips: [[0.82, 0.42], [0.9, 0.52], [0.98, 0.46], [0.96, 0.2]], rays: 4 },
    { near: true, base: [[0.94, -0.05], [0.94, 0.04]], tips: [[1.22, -0.04], [1.4, 0.04], [1.58, 0.12], [1.62, 0.24], [1.5, 0.33], [1.3, 0.3], [1.05, 0.14]], rays: 10, flap: 0.14, late: 0.8 },
    { on: 'belly', pair: true, near: true, from: 0.44, to: 0.5, tips: [[0.56, 0.48], [0.66, 0.56], [0.7, 0.48], [0.62, 0.34]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.3, 0.1], [0.31, 0.16]], tips: [[0.42, 0.11], [0.49, 0.16], [0.47, 0.23], [0.4, 0.25]], rays: 4, flap: 0.4 },
  ],
}

export const asia: Species[] = [koi, fighter, arowana, grassCarp, highFin, snakehead, cherrySalmon, ayu, giantCatfish, goldfish]
