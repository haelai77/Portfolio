import type { Info } from '@utils/pages'

export default {
  path: '/projects/risc-cpu-simulator',
  name: 'Superscalar RISC CPU Simulator',
  short: 'CPU Simulator',
  summary:
    'Cycle-by-cycle simulator of a superscalar, out-of-order processor, based on Tomasulo’s algorithm with register renaming and a reorder buffer.',
  madeWith: 'Python, pandas, NumPy',
  repo: 'https://github.com/haelai77/super_scalar_cpu',
  order: 140,
  view: () => import('./CpuSimulator'),
} satisfies Info
