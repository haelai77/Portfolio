import type { Info } from '@utils/pages'

export default {
  path: '/projects/cyber-snail',
  name: 'Cyber Snail',
  summary:
    'Browser puzzle game built by a team of four in a 36-hour game jam.',
  madeWith: 'JavaScript',
  repo: 'https://github.com/haelai77/css-gamejam-2022',
  order: 190,
  view: () => import('./CyberSnail'),
} satisfies Info
