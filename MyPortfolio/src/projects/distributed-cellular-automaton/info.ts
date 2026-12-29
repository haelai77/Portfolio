import type { Info } from '@utils/pages'

export default {
  path: '/projects/distributed-cellular-automaton',
  name: 'Distributed Cellular Automaton',
  short: 'Game of Life',
  summary:
    'Parallel and distributed implementations of Conway’s Game of Life, with halo exchange, and workers on AWS.',
  madeWith: 'Go, AWS',
  order: 200,
  view: () => import('./GameOfLife'),
} satisfies Info
