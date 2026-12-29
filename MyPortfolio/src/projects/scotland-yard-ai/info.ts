import type { Info } from '@utils/pages'

export default {
  path: '/projects/scotland-yard-ai',
  name: 'Scotland Yard AI',
  summary:
    'Minimax AI with alpha-beta pruning that plays Mr X in the board game Scotland Yard, searching three moves ahead.',
  madeWith: 'Java',
  repo: 'https://github.com/haelai77/CourseWork-SCOTLAND_YARD-',
  order: 160,
  view: () => import('./ScotlandYard'),
} satisfies Info
