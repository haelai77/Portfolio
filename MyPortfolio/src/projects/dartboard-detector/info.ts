import type { Info } from '@utils/pages'

export default {
  path: '/projects/dartboard-detector',
  name: 'Dartboard Detector',
  summary:
    'Object detection with Viola-Jones and a circular Hough transform, which cut detections from 251 to 21 without losing any dartboard already found.',
  madeWith: 'Python, OpenCV, NumPy',
  order: 180,
  view: () => import('./DartboardDetector'),
} satisfies Info
