import type { Info } from '@utils/pages'

export default {
  path: '/projects/alzheimers-staging',
  name: 'Staging Alzheimer’s with Synthetic Data',
  short: 'Alzheimer’s Staging',
  summary:
    'Master’s dissertation: a neural network trained on simulated biomarkers to estimate disease stage, benchmarked against an event-based model.',
  madeWith: 'Python, PyTorch, NumPy, SciPy',
  order: 170,
  view: () => import('./AlzheimerStaging'),
} satisfies Info
