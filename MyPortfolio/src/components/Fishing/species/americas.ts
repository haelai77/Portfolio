/** Fish of the rivers and lakes of the Americas. */

import type { Species } from '../fish'

const piranha: Species = {
  name: 'Red-bellied piranha',
  latin: 'Pygocentrus nattereri',
  cm: [15, 33], most: 50, place: 'Amazon and Paraná basins, South America', status: 'Not at risk', home: [-60, -4], range: [[-70, -6, 6], [-60, -5, 7], [-52, -6, 6], [-57, -18, 6], [-58, -27, 5], [-41, -6, 4]],
  about: 'It barks at rivals by squeezing muscles around its swim bladder. It gathers in shoals mainly to stay safe from bigger animals.',
  source: 'https://www.fishbase.se/summary/Pygocentrus-nattereri.html', odds: [3, 2], fight: 0.45,
  px: 129, reach: 1.2, sit: 0.5, pace: 5, paddle: 4, sway: 0.05,
  top: [[0, 0.05], [0.022, 0.03], [0.034, -0.03], [0.075, -0.1], [0.16, -0.17], [0.28, -0.228], [0.44, -0.252], [0.6, -0.222], [0.76, -0.14], [0.89, -0.066], [1, -0.056]],
  bottom: [[0, 0.06], [0.015, 0.105], [0.07, 0.165], [0.17, 0.226], [0.32, 0.268], [0.48, 0.266], [0.63, 0.22], [0.78, 0.135], [0.9, 0.058], [1, 0.05]],
  head: 0.29, eye: [0.125, -0.05],
  mouth: [[0.004, 0.044], [0.04, 0.042], [0.08, 0.058], [0.115, 0.088]],
  back: ['#1d2b45', '#2c5068', '#4f8791', '#8fb8a6', '#f2a24a', '#ee5a2e', '#cf2336'],
  bands: [-0.8, -0.5, -0.15, 0.12, 0.3, 0.72], under: '#a3163a',
  web: ['#1d2b45', '#3d6478', '#7a5a68'], cheek: ['#ff8a3c', '#f2a24a'], lip: '#fff8e2', iris: '#ff3b2e', pupil: '#140f22',
  marks: (s, t, n, x, y) => {
    if (s < 0.29 && t > 0.22) return n.n(x / 4, y / 2, 14) > 0.6 ? '#ff7a35' : '#e2352f'
    return s > 0.3 && t < 0.15 && t > -0.8 && (x * 3 + y * 5) % 13 < 2 && y % 3 === 0 ? '#d3f0dc' : null
  },
  fins: [
    { on: 'back', from: 0.47, to: 0.64, tips: [[0.57, -0.395], [0.64, -0.385], [0.69, -0.32], [0.7, -0.23]], rays: 7 },
    { on: 'back', from: 0.79, to: 0.83, tips: [[0.83, -0.185], [0.865, -0.175], [0.875, -0.135]], rays: 2 },
    { on: 'belly', from: 0.6, to: 0.9, tips: [[0.665, 0.36], [0.72, 0.335], [0.82, 0.22], [0.94, 0.13]], rays: 11, web: ['#8f1636', '#e2352f', '#ff7a35'] },
    { base: [[0.985, -0.05], [0.985, 0.046]], tips: [[1.16, -0.2], [1.2, -0.15], [1.12, 0], [1.2, 0.15], [1.16, 0.2]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.45, to: 0.49, tips: [[0.49, 0.345], [0.525, 0.34], [0.54, 0.295]], rays: 3, late: 1, web: ['#8f1636', '#e2352f', '#ff7a35'] },
    { pair: true, near: true, base: [[0.305, 0.085], [0.31, 0.135]], tips: [[0.42, 0.13], [0.445, 0.17], [0.38, 0.21]], rays: 4, web: ['#8f1636', '#ff8a3c', '#ffc25e'], flap: 0.34 },
  ],
}

const angelfish: Species = {
  name: 'Freshwater angelfish',
  latin: 'Pterophyllum scalare',
  cm: [6, 10], most: 10.5, place: 'Amazon basin and nearby rivers', status: 'Not at risk', home: [-65, -3.3], range: [[-74, -6, 4], [-67, -3.5, 5], [-58, -3, 5], [-52, -1, 4], [-58.6, 5, 2]],
  about: 'Given two groups of its own kind, it can tell which is bigger and goes to join it. Parents guard their eggs together.',
  source: 'https://www.fishbase.se/summary/Pterophyllum-scalare.html', odds: [2, 0.7], fight: 0.1,
  px: 66, reach: 1.42, sit: 0.5, pace: 2.6, paddle: 2.6, sway: 0.03,
  top: [[0, 0], [0.02, -0.04], [0.1, -0.1], [0.2, -0.2], [0.36, -0.33], [0.54, -0.385], [0.72, -0.33], [0.87, -0.18], [0.95, -0.115], [1, -0.11]],
  bottom: [[0, 0.02], [0.02, 0.05], [0.1, 0.11], [0.2, 0.2], [0.36, 0.32], [0.54, 0.375], [0.72, 0.32], [0.87, 0.18], [0.95, 0.115], [1, 0.11]],
  head: 0.31, eye: [0.185, -0.035],
  mouth: [[0.002, 0.01], [0.03, 0.016], [0.06, 0.035]],
  back: ['#2b2547', '#8d7a52', '#dcb95c', '#f6de94', '#fdf6dc', '#e3ecf4', '#b7c8ec'],
  bands: [-0.93, -0.78, -0.5, -0.15, 0.4, 0.78], under: '#8fa3d8',
  web: ['#7a6fb0', '#c3d3f2', '#f7c9a8'], cheek: ['#7fdfe6', '#8fe6ec'], lip: '#fdf6dc', iris: '#f0472e', pupil: '#1c1633',
  marks: (s, t) => {
    const bar = (at: number, half: number) => Math.abs(s - at + t * t * 0.03) < half
    return bar(0.2, 0.035) || bar(0.52, 0.055) || bar(0.86, 0.05) ? '#241d3d' : bar(0.36, 0.012) || bar(0.69, 0.012) ? '#b5a988' : null
  },
  fins: [
    { on: 'back', from: 0.36, to: 0.84, tips: [[0.56, -0.47], [0.84, -0.63], [1.18, -0.68], [1.02, -0.52], [0.93, -0.36], [0.9, -0.2]], rays: 10 },
    { on: 'belly', from: 0.4, to: 0.84, tips: [[0.58, 0.47], [0.84, 0.62], [1.18, 0.67], [1.02, 0.51], [0.93, 0.35], [0.9, 0.2]], rays: 10 },
    { base: [[0.97, -0.11], [0.97, 0.11]], tips: [[1.4, -0.27], [1.31, -0.14], [1.3, 0], [1.31, 0.14], [1.4, 0.27]], rays: 8 },
    { on: 'belly', pair: true, near: true, from: 0.2, to: 0.24, tips: [[0.47, 0.68], [0.5, 0.68]], rays: 1, late: 1, flap: 0.12, web: ['#3f9fc4', '#8fe6ec', '#d9fbf4'] },
    { pair: true, near: true, base: [[0.36, 0.03], [0.36, 0.11]], tips: [[0.54, 0.03], [0.59, 0.09], [0.5, 0.17]], rays: 4, flap: 0.3 },
  ],
}

const discus: Species = {
  name: 'Discus',
  latin: 'Symphysodon aequifasciatus',
  cm: [9, 13], most: 13.7, place: 'Lower Amazon, Brazil', status: 'Not at risk', home: [-57, -2.4], range: [[-58.5, -2.8, 2], [-55.5, -2.2, 2], [-52.5, -1.8, 2]],
  about: 'Both parents feed their babies with a slime that oozes from their skin. The young live on it for their first few weeks.',
  source: 'https://www.fishbase.se/summary/Symphysodon-aequifasciatus.html', odds: [1, 0.4], fight: 0.15,
  px: 94, reach: 1.18, sit: 0.5, pace: 2.4, paddle: 2.8, sway: 0.025,
  top: [[0, 0.02], [0.012, -0.03], [0.06, -0.11], [0.14, -0.24], [0.28, -0.36], [0.48, -0.415], [0.68, -0.36], [0.84, -0.22], [0.94, -0.11], [1, -0.09]],
  bottom: [[0, 0.04], [0.012, 0.07], [0.06, 0.12], [0.14, 0.24], [0.28, 0.36], [0.48, 0.415], [0.68, 0.36], [0.84, 0.22], [0.94, 0.11], [1, 0.09]],
  head: 0.29, eye: [0.17, -0.03],
  mouth: [[0.002, 0.03], [0.025, 0.033], [0.05, 0.048]],
  back: ['#43182f', '#a5342c', '#d9602a', '#f08f36', '#f9bd58', '#f08f36'],
  bands: [-0.93, -0.72, -0.35, 0.35, 0.8], under: '#a5342c',
  web: ['#1f6f8c', '#3cc9c4', '#e2532c'], cheek: ['#f9bd58', '#3cc9c4'], lip: '#f9bd58', iris: '#ff2f2a', pupil: '#1b0d20',
  marks: (s, t, n, x, y) => {
    const line = y + Math.sin(x / 5 + y / 9) * 1.4 + (n.n(x / 9, y / 9, 7) - 0.5) * 5,
      bar = Math.abs(((s - 0.17) % 0.115) - 0.02) < 0.018 && s > 0.16
    if (((line % 5) + 5) % 5 < 1.7 && (Math.abs(t) > 0.3 || s < 0.42)) return '#35c6c8'
    return bar ? (Math.abs(s - 0.54) < 0.04 ? '#43182f' : '#96302c') : null
  },
  fins: [
    { on: 'back', from: 0.2, to: 0.93, tips: [[0.2, -0.36], [0.34, -0.455], [0.52, -0.5], [0.72, -0.485], [0.88, -0.4], [0.97, -0.28], [0.97, -0.15]], rays: 18 },
    { on: 'belly', from: 0.3, to: 0.93, tips: [[0.34, 0.43], [0.52, 0.5], [0.72, 0.485], [0.88, 0.4], [0.97, 0.28], [0.97, 0.15]], rays: 16 },
    { base: [[0.98, -0.09], [0.98, 0.09]], tips: [[1.13, -0.17], [1.17, -0.1], [1.18, 0], [1.17, 0.1], [1.13, 0.17]], rays: 8, web: ['#43182f', '#f9bd58', '#3cc9c4'] },
    { on: 'belly', pair: true, near: true, from: 0.25, to: 0.31, tips: [[0.46, 0.53], [0.49, 0.52], [0.44, 0.42]], rays: 3, late: 1, web: ['#a5342c', '#ff6a3a', '#3cc9c4'], flap: 0.1 },
    { pair: true, near: true, base: [[0.33, 0.03], [0.33, 0.1]], tips: [[0.46, 0], [0.51, 0.06], [0.46, 0.14]], rays: 5, web: ['#a5342c', '#f9bd58', '#fde3a0'], flap: 0.34 },
  ],
}

const neon: Species = {
  name: 'Neon tetra',
  latin: 'Paracheirodon innesi',
  cm: [2, 3], most: 3, place: 'Streams of the upper Amazon', status: 'Not at risk', home: [-70, -4.2], range: [[-73, -4.5, 3], [-69.5, -4, 3], [-66, -3.6, 2.5]],
  about: 'Its stripes turn grey or black at night while it rests. The glow comes from tiny crystals in its skin that reflect light.',
  source: 'https://www.fishbase.se/summary/Paracheirodon-innesi.html', odds: [3, 1], fight: 0.05,
  px: 140, reach: 1.2, pace: 6.5, paddle: 5, sway: 0.05,
  top: [[0, 0.01], [0.012, -0.02], [0.06, -0.06], [0.14, -0.1], [0.28, -0.135], [0.44, -0.145], [0.62, -0.115], [0.8, -0.068], [0.92, -0.046], [1, -0.05]],
  bottom: [[0, 0.02], [0.012, 0.045], [0.06, 0.08], [0.15, 0.12], [0.3, 0.155], [0.44, 0.155], [0.6, 0.11], [0.78, 0.062], [0.92, 0.044], [1, 0.05]],
  head: 0.235, eye: [0.1, -0.015],
  mouth: [[0.002, 0.014], [0.022, 0.016], [0.045, 0.034]],
  back: ['#1c2a4e', '#3f5a52', '#7e9a68', '#c9d8a8', '#eef3d8', '#fffbea', '#c9d4f2'],
  bands: [-0.85, -0.62, -0.4, -0.05, 0.3, 0.8], under: '#a6b4e2',
  web: ['#7fa5b8', '#cfe9ea', '#f3fbf2'], cheek: ['#d8ecf4', '#a9c8e6'], lip: '#eef3d8', iris: '#35d6f5', pupil: '#101a38',
  marks: (s, t, n, x, y) => {
    const mid = -0.16 - s * 0.12,
      d = t - mid
    if (s > 0.06 && s < 0.86 && Math.abs(d) < 0.27 * Math.min(1, (0.9 - s) * 5)) return d < -0.14 ? '#1173d4' : d < 0.1 ? (n.n(x / 5, y, 4) > 0.7 ? '#c8fff6' : '#2fd9f7') : '#1a9be8'
    if (s > 0.47 - t * 0.03 && t > mid) return t > 0.62 ? '#b3123c' : n.n(x / 6, y / 2, 9) > 0.62 ? '#ff6a4a' : '#ee2340'
    return null
  },
  fins: [
    { on: 'back', from: 0.43, to: 0.54, tips: [[0.52, -0.3], [0.56, -0.29], [0.59, -0.22], [0.59, -0.15]], rays: 6 },
    { on: 'back', from: 0.79, to: 0.82, tips: [[0.83, -0.115], [0.85, -0.108], [0.86, -0.085]], rays: 2 },
    { on: 'belly', from: 0.6, to: 0.8, tips: [[0.655, 0.235], [0.7, 0.22], [0.77, 0.145], [0.85, 0.105]], rays: 8 },
    { base: [[0.985, -0.045], [0.985, 0.045]], tips: [[1.16, -0.185], [1.2, -0.135], [1.1, 0], [1.2, 0.135], [1.16, 0.185]], rays: 9, web: ['#7fa5b8', '#cfe9ea', '#f7b9b4'] },
    { on: 'belly', pair: true, near: true, from: 0.4, to: 0.43, tips: [[0.44, 0.235], [0.475, 0.23], [0.49, 0.185]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.25, 0.055], [0.255, 0.085]], tips: [[0.37, 0.085], [0.38, 0.115], [0.33, 0.13]], rays: 3, flap: 0.34 },
  ],
}

const gar: Species = {
  name: 'Alligator gar',
  latin: 'Atractosteus spatula',
  cm: [90, 220], most: 260, place: 'Mississippi basin and Gulf coast', status: 'Not at risk', home: [-91.2, 31], range: [[-90.5, 35, 3.5], [-91, 31, 3], [-96, 30, 3], [-98, 25.5, 3], [-96.8, 21, 2], [-86.5, 31, 2.5]],
  about: 'Its eggs are bright red and poisonous to people. It can also breathe air, which helps when the water gets warm and stale.',
  source: 'https://www.fishbase.se/summary/Atractosteus-spatula.html', odds: [1, 1.5], fight: 0.95,
  px: 176, reach: 1.13, pace: 2.6, paddle: 2.2, sway: 0.075,
  top: [[0, -0.014], [0.008, -0.03], [0.04, -0.028], [0.12, -0.027], [0.18, -0.052], [0.26, -0.074], [0.4, -0.092], [0.6, -0.09], [0.78, -0.066], [0.91, -0.044], [1, -0.042]],
  bottom: [[0, 0.014], [0.01, 0.027], [0.05, 0.03], [0.12, 0.036], [0.18, 0.052], [0.26, 0.07], [0.4, 0.09], [0.6, 0.086], [0.78, 0.06], [0.91, 0.04], [1, 0.034]],
  head: 0.275, eye: [0.185, -0.018],
  mouth: [[0, -0.002], [0.06, 0.002], [0.13, 0.006], [0.175, 0.02]],
  back: ['#2c3326', '#56602a', '#93902f', '#cfb642', '#f2dc84', '#fdf3cb'], scale: 5,
  bands: [-0.78, -0.45, -0.02, 0.4, 0.75], under: '#c9a86a', spot: '#3d2c24',
  web: ['#8a4a1e', '#de7f2e', '#f7b04e'], cheek: ['#cfb642', '#7d8a34'], lip: '#fffbe6', iris: '#f5c53a', pupil: '#1a1a18',
  marks: (s, t, n, x) => {
    if (s < 0.17 && t > 0) return t < 0.55 && x % 3 > 0 ? '#4a3a1e' : t < 0.55 ? '#fffbe6' : '#d9b54c'
    return s > 0.3 && n.fbm(s * 20, t * 1.6, 11, 2) > 0.57 + (1 - s) * 0.12 && t < 0.5 ? '#3a3a22' : null
  },
  fins: [
    { on: 'back', from: 0.79, to: 0.9, tips: [[0.85, -0.165], [0.9, -0.17], [0.95, -0.13], [0.95, -0.07]], rays: 6, spots: true },
    { on: 'belly', from: 0.77, to: 0.88, tips: [[0.83, 0.16], [0.88, 0.165], [0.93, 0.125], [0.93, 0.066]], rays: 6, spots: true },
    { base: [[0.985, -0.042], [0.985, 0.034]], tips: [[1.05, -0.095], [1.11, -0.065], [1.13, -0.005], [1.1, 0.06], [1.04, 0.085]], rays: 8, spots: true },
    { on: 'belly', pair: true, near: true, from: 0.54, to: 0.57, tips: [[0.59, 0.148], [0.615, 0.142], [0.62, 0.11]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.285, 0.03], [0.29, 0.056]], tips: [[0.37, 0.065], [0.385, 0.095], [0.335, 0.112]], rays: 4, flap: 0.32 },
  ],
}

const trout: Species = {
  name: 'Rainbow trout',
  latin: 'Oncorhynchus mykiss',
  cm: [25, 70], most: 123, place: 'Pacific rivers, California to Kamchatka', status: 'Not at risk', home: [-122.5, 42.5], range: [[-120.5, 37, 3], [-121.5, 44, 4], [-125, 52, 4.5], [-135, 58, 4], [-155, 59, 4], [158, 55, 4]],
  about: 'Some stay in the river all their lives and others go to sea. The ones that go to sea are called steelhead, but they are the same species.',
  source: 'https://www.fishbase.se/summary/Oncorhynchus-mykiss.html', odds: [3, 2], fight: 0.6,
  px: 156, reach: 1.17, pace: 5, paddle: 3.4, sway: 0.075,
  top: [[0, 0], [0.008, -0.03], [0.04, -0.062], [0.12, -0.1], [0.26, -0.134], [0.42, -0.142], [0.62, -0.118], [0.8, -0.074], [0.92, -0.056], [1, -0.062]],
  bottom: [[0, 0.016], [0.012, 0.042], [0.05, 0.066], [0.15, 0.104], [0.3, 0.14], [0.48, 0.145], [0.66, 0.11], [0.82, 0.064], [0.92, 0.052], [1, 0.06]],
  head: 0.22, eye: [0.09, -0.022],
  mouth: [[0.002, 0.012], [0.04, 0.018], [0.085, 0.03], [0.115, 0.046]],
  back: ['#23402f', '#3f7a3e', '#86ad4a', '#d3d27a', '#f9efc6', '#fffaf0', '#d8cdf0'],
  bands: [-0.82, -0.52, -0.3, -0.05, 0.4, 0.8], under: '#b3a4dc', spot: '#23302f',
  web: ['#5f7a34', '#b8bf5a', '#e4d98c'], cheek: ['#ff7d8c', '#f4a3a0'], lip: '#f9efc6', iris: '#f5c542', pupil: '#14201f',
  marks: (s, t, n, x, y) => {
    const row = Math.floor(y / 4),
      along = x + (row % 2) * 3,
      cell = Math.floor(along / 6),
      stray = n.n(cell * 3.7, row * 5.3, 5)
    if (t < 0.3 && Math.abs(t - 0.02) > 0.16 && s > 0.06 && y % 4 < 2 && Math.abs((along % 6) - 1 - stray * 3) < 1 && n.n(cell * 2.9, row * 4.1, 8) > 0.3 + Math.max(0, t) * 2)
      return '#1f2c2c'
    if (s > 0.1 && Math.abs(t - 0.02) < 0.2 - Math.max(0, s - 0.8) * 0.4) return Math.abs(t) < 0.1 ? '#f0405f' : n.n(x / 6, y, 4) > 0.5 ? '#ff7d8c' : '#fa9c9a'
    return null
  },
  fins: [
    { on: 'back', from: 0.42, to: 0.57, tips: [[0.49, -0.262], [0.54, -0.262], [0.6, -0.215], [0.615, -0.14]], rays: 7, spots: true },
    { on: 'back', from: 0.79, to: 0.83, tips: [[0.84, -0.128], [0.868, -0.12], [0.872, -0.09]], rays: 2 },
    { on: 'belly', from: 0.7, to: 0.8, tips: [[0.745, 0.195], [0.79, 0.178], [0.845, 0.112]], rays: 6, web: ['#a8443c', '#f28a5c', '#fff1d0'] },
    { base: [[0.985, -0.058], [0.985, 0.056]], tips: [[1.13, -0.165], [1.17, -0.12], [1.14, 0], [1.17, 0.12], [1.13, 0.165]], rays: 10, spots: true },
    { on: 'belly', pair: true, near: true, from: 0.5, to: 0.54, tips: [[0.555, 0.21], [0.59, 0.2], [0.605, 0.165]], rays: 4, late: 1, web: ['#a8443c', '#f28a5c', '#fff1d0'] },
    { pair: true, near: true, base: [[0.22, 0.06], [0.225, 0.09]], tips: [[0.345, 0.09], [0.36, 0.118], [0.31, 0.138]], rays: 4, web: ['#a8443c', '#f28a5c', '#fff1d0'], flap: 0.32 },
  ],
}

const bass: Species = {
  name: 'Largemouth bass',
  latin: 'Micropterus salmoides',
  cm: [25, 60], most: 97, place: 'Eastern and central North America', status: 'Not at risk', home: [-84, 32.5], range: [[-82, 29, 3], [-85, 33, 4.5], [-91, 33, 5], [-88, 40, 5.5], [-80, 44, 4], [-98, 28, 4]],
  about: 'The heaviest on record is a tie between one from Georgia in 1932 and one from a lake in Japan in 2009. The father guards the nest.',
  source: 'https://www.fishbase.se/summary/Micropterus-salmoides.html', odds: [3, 2], fight: 0.65,
  px: 148, reach: 1.18, sit: 0.52, pace: 4, paddle: 3, sway: 0.06,
  top: [[0, 0.078], [0.026, 0.066], [0.032, -0.055], [0.06, -0.096], [0.15, -0.14], [0.28, -0.186], [0.44, -0.192], [0.6, -0.16], [0.78, -0.092], [0.9, -0.066], [1, -0.07]],
  bottom: [[0, 0.094], [0.014, 0.116], [0.06, 0.13], [0.15, 0.142], [0.3, 0.172], [0.46, 0.176], [0.62, 0.15], [0.79, 0.084], [0.9, 0.058], [1, 0.064]],
  head: 0.32, eye: [0.135, -0.07],
  mouth: [[0.032, -0.045], [0.07, -0.028], [0.125, 0.01], [0.18, 0.056]],
  back: ['#1f3d33', '#2f6b3c', '#6aa043', '#b3c957', '#eeeaa6', '#fffbe4', '#e6d8b4'],
  bands: [-0.8, -0.45, -0.12, 0.2, 0.45, 0.85], under: '#b8b48a',
  web: ['#3d6a38', '#8fae4c', '#d0d27c'], cheek: ['#b3c957', '#4c8a44'], lip: '#eeeaa6', iris: '#f2a83a', pupil: '#131f1c',
  marks: (s, t, n, x, y) => {
    const h = t * 0.12 + 0.012,
      up = -0.052 + Math.max(0, s - 0.03) * 0.66,
      low = 0.074 - s * 0.16
    if (s > 0.03 && s < 0.17 && h > up && h < low) return h > low - 0.02 ? '#f59a8a' : s > 0.09 ? '#4a1530' : '#8f2a42'
    const ragged = (n.n(x / 4, 2, 6) - 0.5) * 0.34
    return s > 0.2 && Math.abs(t + 0.02) < 0.17 + ragged ? '#1c3a33' : s > 0.34 && t < -0.25 && n.fbm(x / 6, y / 4, 9, 2) > 0.6 ? '#2a5a38' : null
  },
  fins: [
    { on: 'back', from: 0.33, to: 0.6, tips: [[0.36, -0.25], [0.42, -0.29], [0.5, -0.275], [0.58, -0.225], [0.62, -0.175]], rays: 9, spiny: 0.45 },
    { on: 'back', from: 0.61, to: 0.8, tips: [[0.68, -0.265], [0.75, -0.272], [0.82, -0.225], [0.85, -0.11]], rays: 8 },
    { on: 'belly', from: 0.64, to: 0.79, tips: [[0.7, 0.225], [0.76, 0.232], [0.82, 0.19], [0.84, 0.09]], rays: 7 },
    { base: [[0.985, -0.066], [0.985, 0.06]], tips: [[1.14, -0.15], [1.18, -0.105], [1.135, 0], [1.18, 0.105], [1.14, 0.15]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.35, to: 0.39, tips: [[0.4, 0.258], [0.44, 0.254], [0.46, 0.21]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.335, 0.04], [0.335, 0.09]], tips: [[0.445, 0.04], [0.48, 0.08], [0.43, 0.135]], rays: 5, web: ['#3d6a38', '#d0d27c', '#f5efb0'], flap: 0.34 },
  ],
}

const sockeye: Species = {
  name: 'Sockeye salmon',
  latin: 'Oncorhynchus nerka',
  cm: [45, 71], most: 84, place: 'North Pacific and its rivers', status: 'Not at risk', home: [-156, 59], range: [[-157, 59, 4], [-150, 60.5, 3], [-133, 56, 4], [-124, 51.5, 4], [-120, 47, 3], [158, 54, 4]],
  about: 'It turns red to breed, using colour from the tiny shrimp it ate at sea. The colour moves out of its flesh and into its skin.',
  source: 'https://www.fishbase.se/summary/Oncorhynchus-nerka.html', odds: [1.5, 1], fight: 0.75,
  px: 152, reach: 1.18, sit: 0.54, pace: 4.5, paddle: 3.2, sway: 0.07,
  top: [[0, 0.03], [0.01, -0.008], [0.05, -0.034], [0.14, -0.066], [0.21, -0.13], [0.31, -0.208], [0.42, -0.218], [0.58, -0.158], [0.76, -0.086], [0.9, -0.052], [1, -0.058]],
  bottom: [[0, 0.07], [0.012, 0.086], [0.03, 0.08], [0.09, 0.094], [0.18, 0.11], [0.32, 0.142], [0.48, 0.142], [0.66, 0.108], [0.82, 0.06], [0.92, 0.048], [1, 0.056]],
  head: 0.235, eye: [0.115, -0.018],
  mouth: [[0.022, 0.066], [0.032, 0.036], [0.09, 0.034], [0.165, 0.058]],
  back: ['#5e1030', '#a3162f', '#d92a2c', '#f4492f', '#ff7a45', '#ffab6b'],
  bands: [-0.82, -0.5, 0.1, 0.6, 0.88], under: '#a3162f',
  web: ['#7a1232', '#d0302f', '#f4694a'], cheek: ['#a8c45a', '#4f8f4c'], lip: '#fff6d8', iris: '#f7cf4a', pupil: '#10201c',
  marks: (s, t, n, x, y) => {
    if (s > 0.235 - t * t * 0.045) return t < 0.35 && n.fbm(x / 6, y / 4, 6, 2) > 0.58 ? '#a3162f' : null
    const h = 0.024 + t * 0.066
    if (s > 0.03 && s < 0.12 && h > 0.036 && h < 0.062 - s * 0.1) return '#3a1026'
    const v = t + (n.n(x / 6, y / 3, 5) - 0.5) * 0.5
    return v < -0.6 ? '#1c4038' : v < -0.1 ? '#2f7048' : v < 0.4 ? '#6da24c' : v < 0.75 ? '#b9cf6c' : '#eef0b4'
  },
  fins: [
    { on: 'back', from: 0.46, to: 0.6, tips: [[0.53, -0.31], [0.58, -0.305], [0.63, -0.245], [0.64, -0.16]], rays: 7 },
    { on: 'back', from: 0.79, to: 0.83, tips: [[0.84, -0.14], [0.87, -0.13], [0.875, -0.09]], rays: 2 },
    { on: 'belly', from: 0.69, to: 0.82, tips: [[0.74, 0.2], [0.79, 0.18], [0.86, 0.105]], rays: 7 },
    { base: [[0.985, -0.054], [0.985, 0.052]], tips: [[1.15, -0.18], [1.18, -0.13], [1.115, 0], [1.18, 0.13], [1.15, 0.18]], rays: 10, web: ['#2c4a3c', '#5f8f52', '#d0503a'] },
    { on: 'belly', pair: true, near: true, from: 0.49, to: 0.53, tips: [[0.545, 0.21], [0.58, 0.2], [0.6, 0.165]], rays: 4, late: 1, web: ['#2c4a3c', '#5f8f52', '#b9cf6c'] },
    { pair: true, near: true, base: [[0.24, 0.055], [0.245, 0.09]], tips: [[0.37, 0.09], [0.385, 0.125], [0.33, 0.145]], rays: 4, web: ['#2c4a3c', '#5f8f52', '#b9cf6c'], flap: 0.32 },
  ],
}

const sturgeon: Species = {
  name: 'Lake sturgeon',
  latin: 'Acipenser fulvescens',
  cm: [90, 200], most: 274, place: 'Great Lakes, Hudson Bay and Mississippi', status: 'Endangered', home: [-87, 44.5], range: [[-86, 45, 5], [-78, 45, 4], [-93, 50, 6], [-82, 51, 4], [-91, 41, 4], [-90, 35.5, 2.5]],
  about: 'In the 1800s people caught so many that their oil was burned to power steamboats. It feels for food on the bottom with its whiskers.',
  source: 'https://www.fishbase.se/summary/Acipenser-fulvescens.html', odds: [0.4, 0.5], fight: 0.95,
  px: 164, reach: 1.2, sit: 0.5, pace: 2.6, paddle: 2.2, sway: 0.08,
  top: [[0, 0.018], [0.01, 0.006], [0.06, -0.014], [0.13, -0.05], [0.22, -0.09], [0.34, -0.108], [0.5, -0.098], [0.68, -0.066], [0.84, -0.04], [0.94, -0.042], [1, -0.06]],
  bottom: [[0, 0.028], [0.01, 0.038], [0.06, 0.05], [0.13, 0.062], [0.22, 0.072], [0.36, 0.076], [0.52, 0.07], [0.7, 0.048], [0.84, 0.022], [0.94, 0.004], [1, -0.026]],
  head: 0.225, eye: [0.11, -0.008],
  mouth: [[0.105, 0.056], [0.12, 0.05], [0.14, 0.054]],
  back: ['#33233f', '#6b3f52', '#a9644f', '#dc9a60', '#f6d39c', '#fff1d6'],
  bands: [-0.6, 0.12, 0.34, 0.52, 0.72], under: '#cfa6a0',
  web: ['#5a3848', '#a86a5c', '#d99c74'], cheek: ['#d1976c', '#7d4d55'], lip: '#fdf0d6', iris: '#f2bf4a', pupil: '#1d1426',
  marks: (s, t) => {
    const u = ((s - 0.24) % 0.056) / 0.056,
      d = Math.abs(t + 0.06)
    return s > 0.24 && s < 0.94 && d < 0.26 * (1 - Math.abs(u - 0.4) * 2) ? '#ffe2ae' : null
  },
  fins: [
    { on: 'back', from: 0.23, to: 0.74, tips: [[0.25, -0.125], [0.36, -0.142], [0.5, -0.132], [0.64, -0.102], [0.76, -0.076]], rays: 12, spiny: 0.75, web: ['#38263f', '#ffe2ae', '#d1976c'], flap: 0.01 },
    { on: 'back', from: 0.74, to: 0.85, tips: [[0.8, -0.145], [0.84, -0.142], [0.88, -0.09], [0.89, -0.05]], rays: 6 },
    { on: 'belly', from: 0.77, to: 0.84, tips: [[0.82, 0.105], [0.86, 0.095], [0.87, 0.045]], rays: 4 },
    { base: [[0.97, -0.054], [0.95, 0]], tips: [[1.17, -0.2], [1.18, -0.18], [1.09, -0.06], [1.05, 0.02], [1.08, 0.09], [1.03, 0.085]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.62, to: 0.66, tips: [[0.68, 0.118], [0.705, 0.108], [0.71, 0.075]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.235, 0.045], [0.25, 0.066]], tips: [[0.35, 0.098], [0.36, 0.125], [0.29, 0.128]], rays: 4, flap: 0.3 },
    { base: [[0.048, 0.044], [0.05, 0.044]], tips: [[0.046, 0.088], [0.05, 0.09]], rays: 1, web: ['#dc9a60', '#f6d39c', '#f6d39c'], flap: 0.1 },
    { base: [[0.084, 0.05], [0.086, 0.05]], tips: [[0.088, 0.098], [0.092, 0.1]], rays: 1, web: ['#dc9a60', '#f6d39c', '#f6d39c'], flap: 0.1 },
  ],
}

const eel: Species = {
  name: 'Electric eel',
  latin: 'Electrophorus electricus',
  cm: [80, 180], most: 250, place: 'Guiana Shield, South America', status: 'Not at risk', home: [-56, 4], range: [[-59.5, 5, 2.5], [-56, 4, 2.5], [-53, 3.5, 2]],
  about: 'It is closer to a catfish than to a true eel. It can give a shock of hundreds of volts, and it has to come up to breathe air.',
  source: 'https://www.fishbase.se/summary/Electrophorus-electricus.html', odds: [0.5, 2], fight: 0.8,
  px: 178, end: 1, reach: 1.06, sit: 0.5, pace: 3, paddle: 4, sway: 0.1,
  top: [[0, 0.01], [0.008, -0.012], [0.04, -0.034], [0.1, -0.052], [0.2, -0.07], [0.32, -0.096], [0.46, -0.092], [0.6, -0.042], [0.74, 0.016], [0.87, 0.028], [1, -0.006]],
  bottom: [[0, 0.022], [0.01, 0.042], [0.05, 0.056], [0.1, 0.06], [0.2, 0.044], [0.32, 0.014], [0.46, 0.01], [0.6, 0.046], [0.74, 0.084], [0.87, 0.072], [1, 0.012]],
  head: 0.135, eye: [0.055, -0.008],
  mouth: [[0.002, 0.018], [0.03, 0.022], [0.06, 0.022], [0.08, 0.034]],
  back: ['#231a3a', '#3b2c5c', '#5a4480', '#80609a', '#f0813c', '#ffb45c'],
  bands: [-0.6, -0.1, 0.35, 0.62, 0.88], under: '#d95a3a',
  web: ['#4a2f5e', '#a0527a', '#e2825c'], cheek: ['#f0813c', '#80609a'], lip: '#ffb45c', iris: '#6fe0d0', pupil: '#120c22',
  marks: (s, t, _n, x) => {
    if (s < 0.2 - t * 0.04 && t > 0.15) return t > 0.6 ? '#ffc46a' : '#f5873a'
    return s > 0.13 && s < 0.95 && Math.abs(t + 0.15) < 0.09 && x % 5 < 2 ? '#ffd86a' : null
  },
  fins: [
    { on: 'belly', from: 0.16, to: 0.99, tips: [[0.18, 0.09], [0.3, 0.06], [0.44, 0.05], [0.58, 0.085], [0.72, 0.128], [0.86, 0.122], [0.98, 0.07], [1.055, 0.0]], rays: 40 },
    { pair: true, near: true, base: [[0.145, 0.008], [0.147, 0.03]], tips: [[0.205, -0.03], [0.228, 0.004], [0.205, 0.04]], rays: 3, flap: 0.3, web: ['#4a2f5e', '#a0527a', '#e2825c'] },
  ],
}

export const americas: Species[] = [piranha, angelfish, discus, neon, gar, trout, bass, sockeye, sturgeon, eel]
