/** The fish there are to catch: how each is built and coloured, and what its card says. */

import type { Species } from './fish'

const gwyniad: Species = {
  name: 'Gwyniad',
  latin: 'Coregonus pennantii',
  cm: [22, 35], most: 35, place: 'Bala Lake, Wales', status: 'Endangered', home: [-3.6, 52.9], range: [],
  about: 'It lives naturally in just one lake in the world: Llyn Tegid, or Bala Lake. A fish brought there in the 1980s eats its eggs, so some eggs were moved to a second lake nearby as a backup.',
  source: 'https://www.fishbase.se/summary/Coregonus-pennantii.html', odds: [3, 3], fight: 0.25,
  px: 160, reach: 1.2, pace: 5, paddle: 3.4, sway: 0.075,
  top: [[0, 0.004], [0.008, -0.016], [0.05, -0.042], [0.14, -0.072], [0.28, -0.1], [0.44, -0.112], [0.64, -0.088], [0.84, -0.045], [0.94, -0.036], [1, -0.042]],
  bottom: [[0, 0.008], [0.01, 0.024], [0.05, 0.044], [0.15, 0.076], [0.32, 0.112], [0.5, 0.114], [0.7, 0.082], [0.85, 0.043], [0.94, 0.036], [1, 0.042]],
  head: 0.205, eye: [0.076, -0.01],
  mouth: [[0.002, 0.012], [0.025, 0.014], [0.045, 0.022]],
  back: ['#1f4a6b', '#2c7a8c', '#5fb3ab', '#a9dccb', '#e6f3dc', '#fdf6dc', '#c3cdee'],
  bands: [-0.88, -0.66, -0.42, -0.12, 0.25, 0.75], under: '#9fb0e0',
  web: ['#2c6a86', '#8ccbc0', '#f0b48c'], cheek: ['#f7d9b4', '#f2a98f'], lip: '#fdf6dc', iris: '#f2c14e', pupil: '#17304a',
  marks: (s, t, _n, x) => (Math.abs(t + 0.06) < 0.05 && s > 0.24 && x % 5 < 3 ? '#5fb3ab' : null),
  fins: [
    { on: 'back', from: 0.42, to: 0.54, tips: [[0.53, -0.24], [0.555, -0.228], [0.565, -0.17], [0.57, -0.12]], rays: 6 },
    { on: 'back', from: 0.79, to: 0.83, tips: [[0.835, -0.088], [0.858, -0.082], [0.862, -0.064]], rays: 2 },
    { on: 'belly', from: 0.72, to: 0.82, tips: [[0.755, 0.155], [0.79, 0.135], [0.85, 0.088]], rays: 6 },
    { base: [[0.985, -0.036], [0.985, 0.036]], tips: [[1.17, -0.155], [1.185, -0.1], [1.1, 0], [1.185, 0.1], [1.17, 0.155]], rays: 10 },
    { on: 'belly', pair: true, near: true, from: 0.49, to: 0.53, tips: [[0.545, 0.178], [0.575, 0.165], [0.595, 0.14]], rays: 4, late: 1 },
    { pair: true, near: true, base: [[0.205, 0.045], [0.21, 0.07]], tips: [[0.345, 0.062], [0.36, 0.085], [0.31, 0.1]], rays: 3, web: ['#2c6a86', '#f7c79c', '#f0b48c'], flap: 0.3 },
  ],
}

const mandarin: Species = {
  name: 'Mandarin fish',
  latin: 'Siniperca chuatsi',
  cm: [22, 60], most: 70, place: 'Rivers of China and the Amur', status: 'Not at risk', home: [114, 30], range: [[114, 29, 7], [117, 35, 5], [109, 24, 4], [128, 48, 7], [134, 48, 5], [123, 44, 5]],
  about: 'It creeps up on smaller fish, then lunges. The Tang dynasty poet Zhang Zhihe put it in a famous poem about a fisherman who is happy to stay out in the rain.',
  source: 'https://www.fishbase.se/summary/28054', odds: [3, 2], fight: 0.5,
  px: 156, reach: 1.21, sit: 0.54, pace: 4, paddle: 3, sway: 0.06,
  top: [[0.004, 0.016], [0.012, -0.004], [0.06, -0.034], [0.15, -0.085], [0.27, -0.155], [0.42, -0.19], [0.6, -0.165], [0.78, -0.09], [0.9, -0.056], [1, -0.06]],
  bottom: [[-0.012, 0.022], [-0.008, 0.042], [0.05, 0.072], [0.15, 0.102], [0.31, 0.146], [0.5, 0.155], [0.67, 0.136], [0.81, 0.078], [0.91, 0.054], [1, 0.06]],
  head: 0.33, eye: [0.13, -0.04],
  mouth: [[-0.01, 0.018], [0.05, 0.034], [0.11, 0.056], [0.15, 0.078]],
  back: ['#5b2f3a', '#96522f', '#cf8a34', '#efbf55', '#fae08e', '#fdf3cb', '#e8b9a8'],
  bands: [-0.85, -0.6, -0.3, 0.15, 0.55, 0.85], under: '#c98d8f', spot: '#7a3440',
  web: ['#96522f', '#efbf55', '#fae08e'], cheek: ['#fae08e', '#7fb08a'], lip: '#fdf3cb', iris: '#f0653a', pupil: '#2b1630',
  marks: (s, t, n, x, y) => {
    const stripe = Math.abs(t * 0.12 - (0.02 - (s - 0.02) * 0.36)) < 0.016 && s < 0.36,
      band = Math.abs(s - 0.5 - (n.n(t * 3, 1, 2) - 0.5) * 0.08) < 0.06 && t < 0.6,
      blot = s > 0.36 && n.fbm(s * 17, t * 2.6, 21, 2) + 0.07 - t * 0.12 > 0.52 && t < 0.65
    return stripe || band || blot ? (n.n(x / 4, y / 2, 14) > 0.8 ? '#96522f' : '#54273a') : null
  },
  fins: [
    { on: 'back', from: 0.29, to: 0.68, tips: [[0.305, -0.2], [0.355, -0.262], [0.43, -0.282], [0.53, -0.258], [0.63, -0.215], [0.7, -0.175]], rays: 10, spiny: 0.42 },
    { on: 'back', from: 0.68, to: 0.85, tips: [[0.76, -0.225], [0.83, -0.235], [0.9, -0.205], [0.93, -0.15], [0.89, -0.09]], rays: 7, spots: true },
    { base: [[0.985, -0.056], [0.985, 0.056]], tips: [[1.15, -0.115], [1.195, -0.07], [1.21, 0], [1.195, 0.07], [1.15, 0.115]], rays: 9, spots: true },
    { on: 'belly', from: 0.66, to: 0.81, tips: [[0.74, 0.205], [0.8, 0.22], [0.865, 0.185], [0.86, 0.11]], rays: 6, spots: true },
    { on: 'belly', pair: true, near: true, from: 0.33, to: 0.37, tips: [[0.395, 0.232], [0.435, 0.228], [0.45, 0.185]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.345, 0.025], [0.345, 0.075]], tips: [[0.43, -0.01], [0.475, 0.03], [0.465, 0.085], [0.41, 0.11]], rays: 5, web: ['#a8443c', '#f49a56', '#fae08e'], flap: 0.34 },
  ],
}

const arapaima: Species = {
  name: 'Arapaima',
  latin: 'Arapaima gigas',
  cm: [145, 290], most: 450, place: 'Amazon basin, South America', status: 'Numbers in the wild unknown', home: [-62, -4], range: [[-72, -5, 7], [-65, -4, 8], [-58, -4, 7], [-53, -3, 5], [-66, -9, 5]],
  about: 'One of the biggest freshwater fish alive. It has to come up for air, and people say you can hear the gulp from a long way off.',
  source: 'https://www.fishbase.se/summary/2076', odds: [2, 1], fight: 1,
  px: 178, reach: 1.1, pace: 2.6, paddle: 2.4, sway: 0.1,
  top: [[0, -0.016], [0.01, -0.029], [0.07, -0.043], [0.17, -0.06], [0.34, -0.083], [0.54, -0.087], [0.72, -0.08], [0.88, -0.058], [1, -0.036]],
  bottom: [[-0.008, -0.012], [0, 0.008], [0.05, 0.034], [0.15, 0.06], [0.34, 0.08], [0.54, 0.084], [0.72, 0.078], [0.88, 0.056], [1, 0.036]],
  head: 0.2, eye: [0.075, -0.018],
  mouth: [[-0.008, -0.014], [0.03, -0.008], [0.065, 0.006]],
  back: ['#1d4a4c', '#2d7a5c', '#66a85a', '#b4cf74', '#f2e7a4', '#f6c9a0'], scale: 6,
  rear: ['#5a1d45', '#a52a4a', '#e2473f', '#ff8258', '#ffbd7c', '#f6c9a0'], turns: 0.8,
  bands: [-0.75, -0.42, 0, 0.4, 0.75], under: '#c98d8f',
  web: ['#7a2148', '#e2473f', '#ff9a5c'], cheek: ['#d9d67e', '#4f9a6a'], lip: '#f2e7a4', iris: '#f2b23e', pupil: '#14302f',
  fins: [
    { on: 'back', from: 0.71, to: 0.95, tips: [[0.76, -0.088], [0.85, -0.1], [0.945, -0.098], [1.005, -0.05]], rays: 7 },
    { on: 'belly', from: 0.73, to: 0.95, tips: [[0.78, 0.087], [0.86, 0.098], [0.945, 0.096], [1.005, 0.05]], rays: 7 },
    { base: [[0.985, -0.034], [0.985, 0.034]], tips: [[1.02, -0.055], [1.075, -0.05], [1.1, 0], [1.075, 0.05], [1.02, 0.055]], rays: 4 },
    { on: 'belly', pair: true, near: true, from: 0.58, to: 0.6, tips: [[0.645, 0.128], [0.665, 0.12], [0.655, 0.1]], rays: 3, late: 1 },
    { pair: true, near: true, base: [[0.205, 0.04], [0.21, 0.062]], tips: [[0.315, 0.085], [0.335, 0.112], [0.28, 0.128]], rays: 4, flap: 0.34 },
  ],
}

const coelacanth: Species = {
  name: 'Coelacanth',
  latin: 'Latimeria chalumnae',
  cm: [145, 190], most: 200, place: 'Deep water off the Comoros', status: 'Critically endangered', sea: true, home: [43.3, -12], range: [[43.5, -12, 4], [42, -22, 3.4], [33.5, -28.5, 3.4], [29, -33.5, 3]],
  about: 'Everyone thought it had died out with the dinosaurs, until one turned up in a catch off South Africa in 1938. Its fins move like legs, and it can live for at least 85 years.',
  source: 'https://www.fishbase.se/summary/2063', odds: [0.5, 3], fight: 0.8,
  px: 160, end: 1.05, reach: 1.14, pace: 1.6, paddle: 1.9, sway: 0.035,
  top: [[0, -0.004], [0.006, -0.028], [0.045, -0.064], [0.12, -0.098], [0.26, -0.132], [0.44, -0.136], [0.62, -0.116], [0.78, -0.084], [0.91, -0.046], [1, -0.018], [1.05, -0.008]],
  bottom: [[0, 0.01], [0.008, 0.036], [0.045, 0.068], [0.12, 0.096], [0.28, 0.128], [0.44, 0.13], [0.62, 0.11], [0.78, 0.08], [0.91, 0.044], [1, 0.018], [1.05, 0.008]],
  head: 0.255, eye: [0.095, -0.03],
  mouth: [[0.002, 0.014], [0.04, 0.02], [0.085, 0.022], [0.12, 0.036]],
  back: ['#1e2560', '#2c4298', '#3f6cc6', '#5f9ee0', '#8fc8ee', '#8a78cc'],
  bands: [-0.7, -0.25, 0.2, 0.55, 0.82], under: '#5a4aa8',
  web: ['#2c4298', '#5f9ee0', '#8fc8ee'], cheek: ['#8fc8ee', '#8a78cc'], lip: '#b9def2', iris: '#f2d95c', pupil: '#14163c',
  marks: (s, _t, n, x, y) => {
    const v = n.fbm(x / 2.6, y / 2.2, 31, 2)
    return v > 0.54 && s > 0.13 ? (v > 0.56 ? '#fbf2dc' : '#f7c9b4') : null
  },
  fins: [
    { on: 'back', from: 0.33, to: 0.42, tips: [[0.345, -0.26], [0.4, -0.292], [0.48, -0.262], [0.525, -0.19]], rays: 6, spiny: 0.15 },
    { on: 'back', from: 0.76, to: 1.01, tips: [[0.85, -0.125], [0.94, -0.134], [1.03, -0.104], [1.075, -0.035]], rays: 8 },
    { on: 'belly', from: 0.76, to: 1.01, tips: [[0.85, 0.125], [0.94, 0.134], [1.03, 0.104], [1.075, 0.035]], rays: 8 },
    { base: [[1.035, -0.01], [1.035, 0.01]], tips: [[1.07, -0.034], [1.12, -0.026], [1.135, 0], [1.12, 0.026], [1.07, 0.034]], rays: 4 },
    { root: [0.595, -0.1], to: [0.675, -0.145], thick: 0.034, fan: 0.115, rays: 7, flap: 0.2, late: 2 },
    { root: [0.635, 0.095], to: [0.715, 0.14], thick: 0.034, fan: 0.115, rays: 7, flap: 0.2, late: 2 },
    { root: [0.48, 0.1], to: [0.555, 0.145], thick: 0.034, fan: 0.115, rays: 4, pair: true, near: true, flap: 0.36, late: 3.1 },
    { root: [0.285, 0.05], to: [0.355, 0.1], thick: 0.036, fan: 0.135, rays: 4, pair: true, near: true, flap: 0.4 },
  ],
}

export const SPECIES = [gwyniad, mandarin, arapaima, coelacanth]
