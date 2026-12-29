import type { Info } from '@utils/pages'

export default {
  path: '/projects',
  name: 'Projects',
  summary: 'Every project Leo has written up, from machine learning and simulations to web apps.',
  menu: true,
  order: 30,
  view: () => import('./Projects'),
} satisfies Info
