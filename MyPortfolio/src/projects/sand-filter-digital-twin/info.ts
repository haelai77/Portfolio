import type { Info } from '@utils/pages'

export default {
  path: '/projects/sand-filter-digital-twin',
  name: 'Industrial Sand Filter Digital Twin',
  short: 'Sand Filter Twin',
  summary:
    'Web app for viewing prototype filter designs and simulations, built with Nijhuis Saur Industries.',
  madeWith: 'Python, Django, JavaScript, SQLite, Docker, Google Cloud',
  order: 220,
  view: () => import('./SandFilter'),
} satisfies Info
