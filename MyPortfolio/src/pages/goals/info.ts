import type { Info } from '@utils/pages'

export default {
  path: '/goals',
  name: 'Goals',
  summary: 'What Leo is working on this year: eight areas, the habits, to dos and goals in each, and how far along they are.',
  menu: true,
  order: 40,
  view: () => import('./Goals'),
} satisfies Info
