import { PROJECTS } from './projects'

type Page = {
  path: string
  name: string
  /** What a link preview says about it. */
  summary?: string
  /** The address a link preview opens, when that isn't the path. */
  sharedAs?: string
}

export const PENNYPINCH = '/projects/pennypinch'

/** The pages in the menu, in order. */
export const PAGES: Page[] = [
  { path: '/', name: 'Home' },
  { path: '/cv', name: 'CV' },
  { path: '/projects', name: 'Projects' },
  {
    path: PENNYPINCH,
    name: 'PennyPinch',
    summary: 'Personal finance app that forecasts my bank balance 30 days ahead from live open-banking data.',
    sharedAs: `${PENNYPINCH}#how-its-built`,
  },
  { path: '/recipies', name: 'Recipes' },
]

/** Every page, for the chat, which reads and opens them, and for the build, which writes a file for each. */
export const ALL_PAGES: Page[] = [
  ...PAGES,
  ...PROJECTS.map(({ slug, title, summary }) => ({ path: `/projects/${slug}`, name: title, summary })),
]
