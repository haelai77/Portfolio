import type { Info } from '@utils/pages'

export default {
  path: '/',
  name: 'Home',
  summary: 'Who Leo Lai is, what he works on, and where he has worked and studied.',
  menu: true,
  order: 10,
  view: () => import('./Home'),
} satisfies Info
