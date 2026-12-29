import type { Info } from '@utils/pages'

export default {
  path: '/recipies',
  name: 'Recipes',
  summary: 'What Leo cooks. The recipes are still to come.',
  menu: true,
  order: 300,
  view: () => import('./Recipes'),
} satisfies Info
