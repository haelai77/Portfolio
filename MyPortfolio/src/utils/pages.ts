import { PROJECTS } from './projects'

/** The pages in the menu, in order. */
export const PAGES = [
  { path: '/', name: 'Home' },
  { path: '/cv', name: 'CV' },
  { path: '/projects', name: 'Projects' },
  { path: '/pennypinch', name: 'PennyPinch' },
  { path: '/recipies', name: 'Recipes' },
]

/** Every page, for the chat, which reads and opens them. */
export const ALL_PAGES = [...PAGES, ...PROJECTS.map(({ slug, title }) => ({ path: `/projects/${slug}`, name: title }))]
