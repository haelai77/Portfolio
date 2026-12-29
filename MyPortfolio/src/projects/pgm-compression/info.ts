import type { Info } from '@utils/pages'

export default {
  path: '/projects/pgm-compression',
  name: 'PGM Lossless Image Compression',
  short: 'PGM Compression',
  summary:
    'Lossless compression for greyscale images, which stores each image as a sequence of drawing instructions.',
  madeWith: 'Written in C',
  order: 210,
  view: () => import('./PgmCompression'),
} satisfies Info
