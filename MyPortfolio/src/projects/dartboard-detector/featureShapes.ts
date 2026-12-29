/** The seven Haar-like features in the cascade's first stage, from its trained `cascade.xml`, in the order AdaBoost chose them. */

type Rect = [x: number, y: number, wide: number, tall: number]

type Feature = {
  whole: Rect // all of the feature, in pixels of the 20 × 20 window
  inner: Rect // the part compared with the rest of it
  brighter: boolean // whether a dartboard has the inner part brighter than the rest, or darker
  name: string
  matches: number // how many of the 500 positive samples it votes for, from running the features on them
}

export const FEATURES: Feature[] = [
  { whole: [9, 7, 3, 3], inner: [10, 8, 1, 1], brighter: true, name: 'Bright spot above the centre', matches: 404 },
  { whole: [13, 0, 7, 6], inner: [13, 3, 7, 3], brighter: true, name: 'Dark top-right corner', matches: 482 },
  { whole: [7, 6, 3, 1], inner: [8, 6, 1, 1], brighter: true, name: 'Bright line between dark ones', matches: 391 },
  { whole: [1, 14, 19, 6], inner: [1, 17, 19, 3], brighter: false, name: 'Dark bottom edge', matches: 496 },
  { whole: [7, 7, 6, 6], inner: [9, 9, 2, 2], brighter: false, name: 'Dark centre', matches: 460 },
  { whole: [0, 0, 5, 20], inner: [0, 5, 5, 10], brighter: true, name: 'Dark left-hand corners', matches: 426 },
  { whole: [10, 0, 10, 20], inner: [15, 0, 5, 20], brighter: false, name: 'Dark right-hand edge', matches: 490 },
]
