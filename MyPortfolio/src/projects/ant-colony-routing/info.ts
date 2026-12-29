import type { Info } from '@utils/pages'

export default {
  path: '/projects/ant-colony-routing',
  name: 'Inverse Ant-Colony Car Routing',
  short: 'Ant-Colony Routing',
  summary:
    'Decentralised traffic routing for self-driving cars using inverted ant colony optimisation, with parameters tuned by a genetic algorithm.',
  madeWith: 'Python, NumPy, Pygame',
  repo: 'https://github.com/haelai77/IACO-For-Autonomous-Cars/tree/ga_done',
  order: 150,
  view: () => import('./AntRouting'),
} satisfies Info
