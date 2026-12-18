/** Fish of the rivers and lakes of the Americas. */

import type { Species } from '../fish'

const piranha: Species = {
  name: 'Red-bellied piranha',
  latin: 'Pygocentrus nattereri',
  cm: [15, 33], most: 50, place: 'Amazon and Paraná basins, South America', status: 'Not at risk', home: [-60, -4], range: [[-70, -6, 6], [-60, -5, 7], [-52, -6, 6], [-57, -18, 6], [-58, -27, 5], [-41, -6, 4]],
  about: 'It barks at rivals by squeezing muscles around its swim bladder. It gathers in shoals mainly to stay safe from bigger animals.',
  source: 'https://www.fishbase.se/summary/Pygocentrus-nattereri.html', odds: [3, 2], fight: 0.45,
  px: 129, reach: 1.2, sit: 0.5, pace: 5, paddle: 4, sway: 0.05,
  top: [[0, 0.0], [0.02, -0.035], [0.06, -0.086], [0.13, -0.17], [0.2, -0.228], [0.28, -0.254], [0.36, -0.264], [0.48, -0.26], [0.6, -0.232], [0.72, -0.17], [0.84, -0.1], [0.93, -0.05], [1, -0.035]],
  bottom: [[0, 0.035], [0.02, 0.075], [0.06, 0.1], [0.13, 0.143], [0.2, 0.17], [0.28, 0.2], [0.36, 0.216], [0.48, 0.24], [0.58, 0.255], [0.7, 0.21], [0.84, 0.14], [0.94, 0.095], [1, 0.088]],
  head: 0.28, eye: [0.09, -0.035],
  mouth: [[0.003, 0.026], [0.04, 0.032], [0.08, 0.05], [0.112, 0.074]],
  back: ['#1d2b45', '#2c5068', '#4f8791', '#8fb8a6', '#f2a24a', '#ee5a2e', '#cf2336'],
  bands: [-0.8, -0.5, -0.15, 0.12, 0.3, 0.72], under: '#a3163a',
  web: ['#1d2b45', '#3d6478', '#7a5a68'], cheek: ['#ff8a3c', '#f2a24a'], lip: '#fff8e2', iris: '#ff3b2e', pupil: '#140f22',
  marks: (s, t, n, x, y) => {
    if (s < 0.29 && t > 0.22) return n.n(x / 4, y / 2, 14) > 0.6 ? '#ff7a35' : '#e2352f'
    return s > 0.3 && t < 0.15 && t > -0.8 && (x * 3 + y * 5) % 13 < 2 && y % 3 === 0 ? '#d3f0dc' : null
  },
  fins: [
    { on: 'back', from: 0.6, to: 0.84, tips: [[0.68, -0.285], [0.76, -0.31], [0.815, -0.305], [0.83, -0.22], [0.86, -0.12]], rays: 8 },
    { on: 'back', from: 0.91, to: 0.94, tips: [[0.93, -0.085], [0.955, -0.075], [0.96, -0.045]], rays: 2 },
    { on: 'belly', from: 0.62, to: 0.95, tips: [[0.7, 0.3], [0.78, 0.33], [0.81, 0.335], [0.86, 0.26], [0.93, 0.16], [0.98, 0.11]], rays: 11, web: ['#8f1636', '#e2352f', '#ff7a35'] },
    { base: [[0.985, -0.035], [0.985, 0.088]], tips: [[1.09, -0.19], [1.15, -0.215], [1.14, -0.08], [1.11, 0.03], [1.16, 0.14], [1.19, 0.245], [1.1, 0.23]], rays: 12 },
    { on: 'belly', pair: true, near: true, from: 0.45, to: 0.49, tips: [[0.48, 0.3], [0.51, 0.295], [0.52, 0.26]], rays: 3, late: 1, web: ['#8f1636', '#e2352f', '#ff7a35'] },
    { pair: true, near: true, base: [[0.305, 0.085], [0.31, 0.135]], tips: [[0.42, 0.13], [0.445, 0.17], [0.38, 0.21]], rays: 4, web: ['#8f1636', '#ff8a3c', '#ffc25e'], flap: 0.34 },
  ],
}

const angelfish: Species = {
  name: 'Freshwater angelfish',
  latin: 'Pterophyllum scalare',
  cm: [6, 10], most: 10.5, place: 'Amazon basin and nearby rivers', status: 'Not at risk', home: [-65, -3.3], range: [[-74, -6, 4], [-67, -3.5, 5], [-58, -3, 5], [-52, -1, 4], [-58.6, 5, 2]],
  about: 'Given two groups of its own kind, it can tell which is bigger and goes to join it. Parents guard their eggs together.',
  source: 'https://www.fishbase.se/summary/Pterophyllum-scalare.html', odds: [2, 0.7], fight: 0.1,
  px: 60, reach: 1.42, sit: 0.5, pace: 2.6, paddle: 2.6, sway: 0.03,
  top: [[0, -0.014], [0.02, -0.035], [0.063, -0.064], [0.134, -0.107], [0.206, -0.157], [0.277, -0.214], [0.35, -0.27], [0.42, -0.305], [0.55, -0.305], [0.68, -0.285], [0.8, -0.2], [0.92, -0.115], [1, -0.1]],
  bottom: [[0, 0.02], [0.03, 0.055], [0.063, 0.09], [0.17, 0.18], [0.26, 0.245], [0.35, 0.3], [0.44, 0.34], [0.6, 0.385], [0.75, 0.37], [0.9, 0.22], [1, 0.11]],
  head: 0.38, eye: [0.24, -0.04],
  mouth: [[0.002, 0.004], [0.025, 0.01], [0.05, 0.025]],
  back: ['#2b2547', '#8d7a52', '#dcb95c', '#f6de94', '#fdf6dc', '#e3ecf4', '#b7c8ec'],
  bands: [-0.93, -0.78, -0.5, -0.15, 0.4, 0.78], under: '#8fa3d8',
  web: ['#7a6fb0', '#c3d3f2', '#f7c9a8'], cheek: ['#7fdfe6', '#8fe6ec'], lip: '#fdf6dc', iris: '#f0472e', pupil: '#1c1633',
  marks: (s, t) => {
    const bar = (at: number, half: number) => Math.abs(s - at + t * t * 0.03) < half
    return bar(0.24, 0.035) || bar(0.52, 0.055) || bar(0.86, 0.05) ? '#241d3d' : bar(0.36, 0.012) || bar(0.69, 0.012) ? '#b5a988' : null
  },
  fins: [
    { on: 'back', from: 0.38, to: 0.93, tips: [[0.42, -0.35], [0.62, -0.45], [0.79, -0.61], [0.92, -0.74], [1.03, -0.84], [0.97, -0.52], [0.95, -0.3], [0.94, -0.15]], rays: 10 },
    { on: 'belly', from: 0.62, to: 0.99, tips: [[0.8, 0.45], [0.95, 0.55], [1.1, 0.65], [1.25, 0.72], [1.38, 0.79], [1.2, 0.5], [1.08, 0.3], [1, 0.15]], rays: 10 },
    { base: [[0.97, -0.09], [0.97, 0.11]], tips: [[1.35, -0.25], [1.29, -0.12], [1.28, 0], [1.3, 0.12], [1.38, 0.24]], rays: 8 },
    { on: 'belly', pair: true, near: true, from: 0.38, to: 0.44, tips: [[1.15, 0.83], [1.23, 0.88]], rays: 2, late: 1, flap: 0.12, web: ['#7fdfe6', '#d9fbf4', '#ffffff'] },
    { pair: true, near: true, base: [[0.48, 0], [0.48, 0.09]], tips: [[0.66, -0.06], [0.7, 0.04], [0.66, 0.14]], rays: 4, flap: 0.3 },
  ],
}

const discus: Species = {
  name: 'Discus',
  latin: 'Symphysodon aequifasciatus',
  cm: [9, 13], most: 13.7, place: 'Lower Amazon, Brazil', status: 'Not at risk', home: [-57, -2.4], range: [[-58.5, -2.8, 2], [-55.5, -2.2, 2], [-52.5, -1.8, 2]],
  about: 'Both parents feed their babies with a slime that oozes from their skin. The young live on it for their first few weeks.',
  source: 'https://www.fishbase.se/summary/Symphysodon-aequifasciatus.html', odds: [1, 0.4], fight: 0.15,
  px: 90, reach: 1.36, sit: 0.5, pace: 2.4, paddle: 2.8, sway: 0.025,
  top: [[0, -0.02], [0.01, -0.06], [0.04, -0.12], [0.08, -0.2], [0.14, -0.3], [0.2, -0.37], [0.3, -0.425], [0.42, -0.45], [0.55, -0.44], [0.68, -0.38], [0.82, -0.26], [0.93, -0.15], [1, -0.1]],
  bottom: [[0, 0.02], [0.02, 0.04], [0.06, 0.09], [0.13, 0.18], [0.2, 0.26], [0.3, 0.32], [0.42, 0.36], [0.55, 0.37], [0.68, 0.34], [0.82, 0.25], [0.93, 0.15], [1, 0.1]],
  head: 0.27, eye: [0.1, -0.09],
  mouth: [[0.002, 0], [0.022, 0.006], [0.045, 0.02]],
  back: ['#43182f', '#a5342c', '#d9602a', '#f08f36', '#f9bd58', '#f08f36'],
  bands: [-0.93, -0.72, -0.35, 0.35, 0.8], under: '#a5342c',
  web: ['#1f6f8c', '#3cc9c4', '#e2532c'], cheek: ['#f9bd58', '#3cc9c4'], lip: '#f9bd58', iris: '#ff2f2a', pupil: '#1b0d20',
  marks: (s, t, n, x, y) => {
    const line = y + Math.sin(x / 5 + y / 9) * 1.4 + (n.n(x / 9, y / 9, 7) - 0.5) * 5,
      bar = Math.abs(((s - 0.08) % 0.115) - 0.02) < 0.018 && s > 0.07
    if (((line % 5) + 5) % 5 < 1.7 && (Math.abs(t) > 0.3 || s < 0.42)) return '#35c6c8'
    return bar ? (Math.abs(s - 0.56) < 0.04 || s < 0.13 ? '#43182f' : '#96302c') : null
  },
  fins: [
    { on: 'back', from: 0.2, to: 0.97, tips: [[0.26, -0.47], [0.34, -0.52], [0.47, -0.56], [0.61, -0.57], [0.75, -0.53], [0.88, -0.45], [1.02, -0.38], [1.18, -0.34], [1.06, -0.2], [1, -0.12]], rays: 18 },
    { on: 'belly', from: 0.36, to: 0.97, tips: [[0.44, 0.4], [0.58, 0.455], [0.74, 0.475], [0.88, 0.46], [1.01, 0.44], [1.08, 0.42], [1.04, 0.26], [0.99, 0.12]], rays: 16 },
    { base: [[0.98, -0.1], [0.98, 0.1]], tips: [[1.17, -0.17], [1.32, -0.16], [1.35, 0.05], [1.31, 0.24], [1.2, 0.3]], rays: 8, web: ['#43182f', '#f9bd58', '#3cc9c4'] },
    { on: 'belly', pair: true, near: true, from: 0.22, to: 0.27, tips: [[0.52, 0.56], [0.55, 0.56], [0.45, 0.44]], rays: 3, late: 1, web: ['#a5342c', '#ff6a3a', '#3cc9c4'], flap: 0.1 },
    { pair: true, near: true, base: [[0.21, 0.04], [0.21, 0.12]], tips: [[0.3, 0.06], [0.32, 0.15], [0.27, 0.2]], rays: 5, web: ['#a5342c', '#f9bd58', '#fde3a0'], flap: 0.34 },
  ],
}

const neon: Species = {
  name: 'Neon tetra',
  latin: 'Paracheirodon innesi',
  cm: [2, 3], most: 3, place: 'Streams of the upper Amazon', status: 'Not at risk', home: [-70, -4.2], range: [[-73, -4.5, 3], [-69.5, -4, 3], [-66, -3.6, 2.5]],
  about: 'Its stripes turn grey or black at night while it rests. The glow comes from tiny crystals in its skin that reflect light.',
  source: 'https://www.fishbase.se/summary/Paracheirodon-innesi.html', odds: [3, 1], fight: 0.05,
  px: 140, reach: 1.2, pace: 6.5, paddle: 5, sway: 0.05,
  top: [[0, -0.007], [0.01, -0.025], [0.034, -0.036], [0.063, -0.05], [0.134, -0.071], [0.206, -0.093], [0.277, -0.107], [0.35, -0.117], [0.42, -0.126], [0.52, -0.131], [0.6, -0.125], [0.71, -0.1], [0.85, -0.071], [1, -0.048]],
  bottom: [[0, 0.01], [0.02, 0.022], [0.063, 0.05], [0.134, 0.079], [0.206, 0.1], [0.3, 0.118], [0.42, 0.125], [0.52, 0.125], [0.62, 0.118], [0.71, 0.104], [0.85, 0.064], [1, 0.043]],
  head: 0.25, eye: [0.12, 0],
  mouth: [[0.002, 0.012], [0.018, 0.016], [0.036, 0.03]],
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
    { on: 'back', from: 0.54, to: 0.69, tips: [[0.6, -0.17], [0.66, -0.225], [0.69, -0.24], [0.71, -0.17], [0.72, -0.12]], rays: 6 },
    { on: 'back', from: 0.84, to: 0.87, tips: [[0.87, -0.09], [0.89, -0.085], [0.9, -0.065]], rays: 2 },
    { on: 'belly', from: 0.6, to: 0.88, tips: [[0.64, 0.2], [0.67, 0.225], [0.74, 0.14], [0.86, 0.09], [0.9, 0.06]], rays: 8 },
    { base: [[0.985, -0.048], [0.985, 0.043]], tips: [[1.13, -0.16], [1.17, -0.12], [1.08, -0.005], [1.17, 0.11], [1.13, 0.15]], rays: 9, web: ['#7fa5b8', '#cfe9ea', '#f7b9b4'] },
    { on: 'belly', pair: true, near: true, from: 0.42, to: 0.45, tips: [[0.45, 0.17], [0.48, 0.165], [0.49, 0.135]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.25, 0.055], [0.255, 0.085]], tips: [[0.37, 0.085], [0.38, 0.115], [0.33, 0.13]], rays: 3, flap: 0.34 },
  ],
}

const gar: Species = {
  name: 'Alligator gar',
  latin: 'Atractosteus spatula',
  cm: [90, 220], most: 260, place: 'Mississippi basin and Gulf coast', status: 'Not at risk', home: [-91.2, 31], range: [[-90.5, 35, 3.5], [-91, 31, 3], [-96, 30, 3], [-98, 25.5, 3], [-96.8, 21, 2], [-86.5, 31, 2.5]],
  about: 'Its eggs are bright red and poisonous to people. It can also breathe air, which helps when the water gets warm and stale.',
  source: 'https://www.fishbase.se/summary/Atractosteus-spatula.html', odds: [1, 1.5], fight: 0.95,
  px: 176, reach: 1.16, pace: 2.6, paddle: 2.2, sway: 0.075,
  top: [[0, -0.008], [0.01, -0.014], [0.06, -0.016], [0.13, -0.024], [0.2, -0.036], [0.26, -0.049], [0.33, -0.062], [0.43, -0.072], [0.56, -0.079], [0.7, -0.076], [0.84, -0.062], [0.93, -0.048], [1, -0.038]],
  bottom: [[0, 0.004], [0.01, 0.01], [0.06, 0.01], [0.13, 0.015], [0.2, 0.021], [0.26, 0.033], [0.35, 0.044], [0.49, 0.057], [0.63, 0.064], [0.76, 0.06], [0.88, 0.05], [1, 0.042]],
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
    { on: 'back', from: 0.86, to: 0.96, tips: [[0.89, -0.1], [0.94, -0.105], [0.98, -0.085], [0.99, -0.06]], rays: 7, spots: true },
    { on: 'belly', from: 0.84, to: 0.95, tips: [[0.88, 0.11], [0.92, 0.12], [0.96, 0.095], [0.97, 0.06]], rays: 7, spots: true },
    { base: [[0.985, -0.04], [0.99, 0.042]], tips: [[1.03, -0.085], [1.08, -0.085], [1.11, -0.05], [1.12, 0], [1.11, 0.05], [1.07, 0.08], [1.02, 0.08]], rays: 12, spots: true },
    { on: 'belly', pair: true, near: true, from: 0.53, to: 0.57, tips: [[0.59, 0.1], [0.62, 0.098], [0.625, 0.072]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.27, 0.022], [0.275, 0.038]], tips: [[0.33, 0.05], [0.345, 0.062], [0.3, 0.07]], rays: 4, flap: 0.32 },
  ],
}

const trout: Species = {
  name: 'Rainbow trout',
  latin: 'Oncorhynchus mykiss',
  cm: [25, 70], most: 123, place: 'Pacific rivers, California to Kamchatka', status: 'Not at risk', home: [-122.5, 42.5], range: [[-120.5, 37, 3], [-121.5, 44, 4], [-125, 52, 4.5], [-135, 58, 4], [-155, 59, 4], [158, 55, 4]],
  about: 'Some stay in the river all their lives and others go to sea. The ones that go to sea are called steelhead, but they are the same species.',
  source: 'https://www.fishbase.se/summary/Oncorhynchus-mykiss.html', odds: [3, 2], fight: 0.6,
  px: 156, reach: 1.17, pace: 5, paddle: 3.4, sway: 0.075,
  top: [[0, -0.005], [0.01, -0.03], [0.034, -0.045], [0.07, -0.062], [0.134, -0.083], [0.21, -0.1], [0.32, -0.114], [0.46, -0.121], [0.6, -0.117], [0.72, -0.1], [0.83, -0.084], [0.92, -0.07], [1, -0.062]],
  bottom: [[0, 0.01], [0.015, 0.025], [0.06, 0.043], [0.134, 0.063], [0.21, 0.075], [0.32, 0.086], [0.46, 0.093], [0.6, 0.093], [0.72, 0.086], [0.83, 0.074], [0.92, 0.064], [1, 0.06]],
  head: 0.2, eye: [0.072, -0.008],
  mouth: [[0.002, 0.006], [0.04, 0.012], [0.075, 0.02], [0.1, 0.03]],
  back: ['#23402f', '#3f7a3e', '#86ad4a', '#d3d27a', '#f9efc6', '#fffaf0', '#d8cdf0'],
  bands: [-0.82, -0.52, -0.3, -0.05, 0.4, 0.8], under: '#b3a4dc', spot: '#23302f',
  web: ['#5f7a34', '#b8bf5a', '#e4d98c'], cheek: ['#ff7d8c', '#f4a3a0'], lip: '#f9efc6', iris: '#f5c542', pupil: '#14201f',
  marks: (s, t, n, x, y) => {
    const row = Math.floor(y / 4),
      along = x + (row % 2) * 3,
      cell = Math.floor(along / 6),
      stray = n.n(cell * 3.7, row * 5.3, 5)
    if (t < 0.45 && Math.abs(t - 0.02) > 0.16 && s > 0.06 && y % 4 < 2 && Math.abs((along % 6) - 1 - stray * 3) < 1 && n.n(cell * 2.9, row * 4.1, 8) > 0.12 + Math.max(0, t) * 1.2)
      return '#1f2c2c'
    if (s > 0.1 && Math.abs(t - 0.02) < 0.2 - Math.max(0, s - 0.8) * 0.4) return Math.abs(t) < 0.1 ? '#f0405f' : n.n(x / 6, y, 4) > 0.5 ? '#ff7d8c' : '#fa9c9a'
    return null
  },
  fins: [
    { on: 'back', from: 0.48, to: 0.62, tips: [[0.53, -0.165], [0.57, -0.165], [0.62, -0.14], [0.64, -0.12]], rays: 7, spots: true },
    { on: 'back', from: 0.83, to: 0.87, tips: [[0.86, -0.1], [0.885, -0.097], [0.89, -0.075]], rays: 2 },
    { on: 'belly', from: 0.74, to: 0.83, tips: [[0.77, 0.125], [0.81, 0.118], [0.86, 0.075]], rays: 6, web: ['#a8443c', '#f28a5c', '#fff1d0'] },
    { base: [[0.985, -0.062], [0.985, 0.06]], tips: [[1.1, -0.12], [1.13, -0.1], [1.09, 0], [1.13, 0.1], [1.1, 0.12]], rays: 10, spots: true },
    { on: 'belly', pair: true, near: true, from: 0.52, to: 0.56, tips: [[0.56, 0.125], [0.59, 0.12], [0.6, 0.095]], rays: 4, late: 1, web: ['#a8443c', '#f28a5c', '#fff1d0'] },
    { pair: true, near: true, base: [[0.21, 0.04], [0.215, 0.062]], tips: [[0.3, 0.075], [0.315, 0.095], [0.27, 0.105]], rays: 4, web: ['#a8443c', '#f28a5c', '#fff1d0'], flap: 0.32 },
  ],
}

const bass: Species = {
  name: 'Largemouth bass',
  latin: 'Micropterus salmoides',
  cm: [25, 60], most: 97, place: 'Eastern and central North America', status: 'Not at risk', home: [-84, 32.5], range: [[-82, 29, 3], [-85, 33, 4.5], [-91, 33, 5], [-88, 40, 5.5], [-80, 44, 4], [-98, 28, 4]],
  about: 'The heaviest on record is a tie between one from Georgia in 1932 and one from a lake in Japan in 2009. The father guards the nest.',
  source: 'https://www.fishbase.se/summary/Micropterus-salmoides.html', odds: [3, 2], fight: 0.65,
  px: 148, reach: 1.18, sit: 0.52, pace: 4, paddle: 3, sway: 0.06,
  top: [[0, -0.006], [0.015, -0.02], [0.034, -0.03], [0.063, -0.05], [0.106, -0.07], [0.163, -0.1], [0.234, -0.13], [0.32, -0.157], [0.42, -0.171], [0.53, -0.176], [0.63, -0.17], [0.76, -0.107], [0.85, -0.079], [0.94, -0.058], [1, -0.05]],
  bottom: [[0, 0.006], [0.02, 0.04], [0.09, 0.085], [0.16, 0.113], [0.25, 0.138], [0.35, 0.154], [0.46, 0.162], [0.56, 0.164], [0.66, 0.152], [0.78, 0.12], [0.89, 0.086], [1, 0.064]],
  head: 0.34, eye: [0.127, -0.036],
  mouth: [[0.002, 0.008], [0.06, 0.014], [0.12, 0.03], [0.172, 0.052]],
  back: ['#1f3d33', '#2f6b3c', '#6aa043', '#b3c957', '#eeeaa6', '#fffbe4', '#e6d8b4'],
  bands: [-0.8, -0.45, -0.12, 0.2, 0.45, 0.85], under: '#b8b48a',
  web: ['#3d6a38', '#8fae4c', '#d0d27c'], cheek: ['#b3c957', '#4c8a44'], lip: '#eeeaa6', iris: '#f2a83a', pupil: '#131f1c',
  marks: (s, t, n, x, y) => {
    /* The gape: a thin dark wedge under the jaw line, which runs back past the eye. */
    const h = 0.011 + t * (0.028 + s * 0.5),
      jaw = 0.008 + s * 0.1 + s * s * 0.9
    if (s > 0.01 && s < 0.175 && h > jaw && h < jaw + 0.03 * (1 - (s / 0.18) ** 2)) return '#4a1530'
    const ragged = (n.n(x / 4, 2, 6) - 0.5) * 0.34
    return s > 0.2 && Math.abs(t + 0.02) < 0.17 + ragged ? '#1c3a33' : s > 0.34 && t < -0.25 && n.fbm(x / 6, y / 4, 9, 2) > 0.6 ? '#2a5a38' : null
  },
  fins: [
    { on: 'back', from: 0.36, to: 0.62, tips: [[0.4, -0.255], [0.46, -0.27], [0.53, -0.255], [0.59, -0.21], [0.62, -0.18]], rays: 9, spiny: 0.55 },
    { on: 'back', from: 0.62, to: 0.8, tips: [[0.65, -0.24], [0.71, -0.255], [0.77, -0.235], [0.81, -0.17], [0.82, -0.1]], rays: 8 },
    { on: 'belly', from: 0.68, to: 0.8, tips: [[0.72, 0.2], [0.77, 0.215], [0.81, 0.17], [0.82, 0.1]], rays: 7 },
    { base: [[0.985, -0.05], [0.985, 0.064]], tips: [[1.13, -0.155], [1.17, -0.12], [1.11, 0.005], [1.18, 0.115], [1.15, 0.14]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.33, to: 0.37, tips: [[0.39, 0.225], [0.43, 0.236], [0.44, 0.195]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.345, 0.05], [0.345, 0.09]], tips: [[0.45, 0.05], [0.48, 0.08], [0.43, 0.12]], rays: 5, web: ['#3d6a38', '#d0d27c', '#f5efb0'], flap: 0.34 },
  ],
}

const sockeye: Species = {
  name: 'Sockeye salmon',
  latin: 'Oncorhynchus nerka',
  cm: [45, 71], most: 84, place: 'North Pacific and its rivers', status: 'Not at risk', home: [-156, 59], range: [[-157, 59, 4], [-150, 60.5, 3], [-133, 56, 4], [-124, 51.5, 4], [-120, 47, 3], [158, 54, 4]],
  about: 'It turns red to breed, using colour from the tiny shrimp it ate at sea. The colour moves out of its flesh and into its skin.',
  source: 'https://www.fishbase.se/summary/Oncorhynchus-nerka.html', odds: [1.5, 1], fight: 0.75,
  px: 152, reach: 1.22, sit: 0.54, pace: 4.5, paddle: 3.2, sway: 0.07,
  top: [[0, -0.02], [0.02, -0.03], [0.1, -0.037], [0.15, -0.052], [0.22, -0.082], [0.3, -0.114], [0.4, -0.136], [0.5, -0.141], [0.6, -0.128], [0.7, -0.094], [0.8, -0.067], [0.9, -0.048], [1, -0.034]],
  bottom: [[0, 0.035], [0.02, 0.05], [0.06, 0.065], [0.1, 0.078], [0.15, 0.098], [0.22, 0.117], [0.3, 0.133], [0.42, 0.145], [0.54, 0.15], [0.66, 0.138], [0.78, 0.112], [0.9, 0.075], [0.96, 0.056], [1, 0.05]],
  head: 0.26, eye: [0.14, 0.003],
  mouth: [[0.006, 0.03], [0.022, 0.016], [0.06, 0.03], [0.12, 0.045], [0.19, 0.06]],
  back: ['#5e1030', '#a3162f', '#d92a2c', '#f4492f', '#ff7a45', '#ffab6b'],
  bands: [-0.82, -0.5, 0.1, 0.6, 0.88], under: '#a3162f',
  web: ['#7a1232', '#d0302f', '#f4694a'], cheek: ['#a8c45a', '#4f8f4c'], lip: '#fff6d8', iris: '#f7cf4a', pupil: '#10201c',
  marks: (s, t, n, x, y) => {
    if (s > 0.26 - t * t * 0.045) return t < 0.35 && n.fbm(x / 6, y / 4, 6, 2) > 0.58 ? '#a3162f' : null
    const h = 0.024 + t * 0.066
    if (s > 0.03 && s < 0.12 && h > 0.036 && h < 0.062 - s * 0.1) return '#3a1026'
    const v = t + (n.n(x / 6, y / 3, 5) - 0.5) * 0.5
    return v < -0.6 ? '#1c4038' : v < -0.1 ? '#2f7048' : v < 0.4 ? '#6da24c' : v < 0.75 ? '#b9cf6c' : '#eef0b4'
  },
  fins: [
    { on: 'back', from: 0.54, to: 0.69, tips: [[0.6, -0.215], [0.63, -0.22], [0.67, -0.175], [0.7, -0.11]], rays: 7 },
    { on: 'back', from: 0.91, to: 0.95, tips: [[0.93, -0.07], [0.955, -0.067], [0.96, -0.05]], rays: 2 },
    { on: 'belly', from: 0.78, to: 0.92, tips: [[0.83, 0.175], [0.86, 0.185], [0.9, 0.12], [0.93, 0.075]], rays: 7 },
    { base: [[0.985, -0.034], [0.985, 0.05]], tips: [[1.15, -0.105], [1.165, -0.08], [1.11, 0.02], [1.175, 0.125], [1.18, 0.15]], rays: 10, web: ['#2c4a3c', '#5f8f52', '#d0503a'] },
    { on: 'belly', pair: true, near: true, from: 0.58, to: 0.62, tips: [[0.62, 0.2], [0.645, 0.205], [0.66, 0.165]], rays: 4, late: 1, web: ['#2c4a3c', '#5f8f52', '#b9cf6c'] },
    { pair: true, near: true, base: [[0.27, 0.085], [0.275, 0.11]], tips: [[0.4, 0.115], [0.42, 0.135], [0.36, 0.14]], rays: 4, web: ['#2c4a3c', '#5f8f52', '#b9cf6c'], flap: 0.32 },
  ],
}

const sturgeon: Species = {
  name: 'Lake sturgeon',
  latin: 'Acipenser fulvescens',
  cm: [90, 200], most: 274, place: 'Great Lakes, Hudson Bay and Mississippi', status: 'Endangered', home: [-87, 44.5], range: [[-86, 45, 5], [-78, 45, 4], [-93, 50, 6], [-82, 51, 4], [-91, 41, 4], [-90, 35.5, 2.5]],
  about: 'In the 1800s people caught so many that their oil was burned to power steamboats. It feels for food on the bottom with its whiskers.',
  source: 'https://www.fishbase.se/summary/Acipenser-fulvescens.html', odds: [0.4, 0.5], fight: 0.95,
  px: 164, reach: 1.2, sit: 0.5, pace: 2.6, paddle: 2.2, sway: 0.08,
  top: [[0, 0.008], [0.02, -0.014], [0.06, -0.03], [0.1, -0.048], [0.14, -0.06], [0.2, -0.07], [0.26, -0.083], [0.34, -0.09], [0.42, -0.091], [0.5, -0.089], [0.58, -0.08], [0.66, -0.072], [0.74, -0.056], [0.82, -0.038], [0.9, -0.022], [1, -0.005]],
  bottom: [[0, 0.016], [0.02, 0.024], [0.06, 0.033], [0.1, 0.039], [0.14, 0.048], [0.18, 0.059], [0.22, 0.069], [0.3, 0.078], [0.42, 0.092], [0.5, 0.098], [0.58, 0.095], [0.66, 0.086], [0.78, 0.075], [0.9, 0.07], [1, 0.06]],
  head: 0.255, eye: [0.083, -0.006],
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
    { on: 'back', from: 0.25, to: 0.78, tips: [[0.27, -0.093], [0.36, -0.101], [0.5, -0.099], [0.64, -0.084], [0.78, -0.055]], rays: 12, spiny: 0.75, web: ['#38263f', '#ffe2ae', '#d1976c'], flap: 0.01 },
    { on: 'back', from: 0.83, to: 0.96, tips: [[0.89, -0.105], [0.92, -0.115], [0.93, -0.07], [0.95, -0.02]], rays: 6 },
    { on: 'belly', from: 0.92, to: 0.98, tips: [[0.96, 0.115], [0.985, 0.125], [0.99, 0.08]], rays: 4 },
    { base: [[0.99, -0.004], [0.96, 0.062]], tips: [[1.05, -0.032], [1.17, -0.09], [1.15, -0.04], [1.11, 0.02], [1.13, 0.137], [1.06, 0.115], [1, 0.075]], rays: 12 },
    { on: 'belly', pair: true, near: true, from: 0.68, to: 0.72, tips: [[0.71, 0.14], [0.73, 0.15], [0.76, 0.1]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.24, 0.058], [0.255, 0.075]], tips: [[0.3, 0.12], [0.32, 0.13], [0.27, 0.13]], rays: 4, flap: 0.3 },
    { base: [[0.032, 0.026], [0.035, 0.026]], tips: [[0.03, 0.064], [0.034, 0.066]], rays: 1, web: ['#c98a62', '#f6d39c', '#fff1d6'], flap: 0.1 },
    { base: [[0.056, 0.032], [0.059, 0.032]], tips: [[0.058, 0.07], [0.062, 0.072]], rays: 1, web: ['#c98a62', '#f6d39c', '#fff1d6'], flap: 0.1 },
  ],
}

const eel: Species = {
  name: 'Electric eel',
  latin: 'Electrophorus electricus',
  cm: [80, 180], most: 250, place: 'Guiana Shield, South America', status: 'Not at risk', home: [-56, 4], range: [[-59.5, 5, 2.5], [-56, 4, 2.5], [-53, 3.5, 2]],
  about: 'It is closer to a catfish than to a true eel. It can give a shock of hundreds of volts, and it has to come up to breathe air.',
  source: 'https://www.fishbase.se/summary/Electrophorus-electricus.html', odds: [0.5, 2], fight: 0.8,
  px: 178, end: 1, reach: 1.06, sit: 0.5, pace: 3, paddle: 4, sway: 0.1,
  top: [[0, -0.002], [0.02, -0.025], [0.06, -0.05], [0.1, -0.068], [0.14, -0.072], [0.18, -0.071], [0.26, -0.069], [0.3, -0.075], [0.36, -0.084], [0.44, -0.091], [0.5, -0.088], [0.58, -0.078], [0.66, -0.069], [0.74, -0.058], [0.82, -0.048], [0.9, -0.037], [0.95, -0.029], [1, -0.01]],
  bottom: [[0, 0.004], [0.02, 0.012], [0.06, 0.007], [0.1, 0.005], [0.14, 0.004], [0.2, 0], [0.3, -0.005], [0.4, -0.012], [0.5, -0.006], [0.58, 0.004], [0.66, 0.012], [0.74, 0.016], [0.82, 0.016], [0.9, 0.012], [1, -0.004]],
  head: 0.14, eye: [0.076, -0.028],
  mouth: [[0.002, 0], [0.03, 0.004], [0.056, 0.004]],
  back: ['#231a3a', '#3b2c5c', '#5a4480', '#80609a', '#f0813c', '#ffb45c'],
  bands: [-0.6, -0.1, 0.35, 0.62, 0.88], under: '#d95a3a',
  web: ['#4a2f5e', '#a0527a', '#e2825c'], cheek: ['#f0813c', '#80609a'], lip: '#ffb45c', iris: '#6fe0d0', pupil: '#120c22',
  marks: (s, t, _n, x) => {
    if (s < 0.2 - t * 0.04 && t > 0.15 - Math.max(0, 0.14 - s) * 3) return t > 0.6 ? '#ffc46a' : '#f5873a'
    return s > 0.13 && s < 0.95 && Math.abs(t + 0.15) < 0.09 && x % 5 < 2 ? '#ffd86a' : null
  },
  fins: [
    { on: 'belly', from: 0.18, to: 0.99, tips: [[0.2, 0.014], [0.3, 0.012], [0.42, 0.01], [0.5, 0.02], [0.6, 0.032], [0.7, 0.043], [0.8, 0.042], [0.9, 0.036], [0.97, 0.022], [1.02, 0]], rays: 40 },
    { pair: true, near: true, base: [[0.13, -0.02], [0.132, 0]], tips: [[0.17, -0.04], [0.185, -0.015], [0.17, 0.01]], rays: 3, flap: 0.3, web: ['#4a2f5e', '#a0527a', '#e2825c'] },
  ],
}

export const americas: Species[] = [piranha, angelfish, discus, neon, gar, trout, bass, sockeye, sturgeon, eel]
