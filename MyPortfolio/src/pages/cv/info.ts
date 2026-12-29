import type { Info } from '@utils/pages'

export default {
  path: '/cv',
  name: 'CV',
  summary: 'Leo’s work experience, education, skills and hobbies, with a PDF to download.',
  menu: true,
  order: 20,
  view: () => import('./CV'),
} satisfies Info
