import type { Info } from '@utils/pages'

export default {
  path: '/projects/this-website',
  name: 'This Website',
  summary:
    'How this site works: a React front end that paints its own landscape, and a FastAPI back end behind the chat, the Goals page and PennyPinch.',
  madeWith: 'TypeScript, React, Python, FastAPI, PostgreSQL',
  repo: 'https://github.com/haelai77/Portfolio',
  order: 130,
  view: () => import('./ThisWebsite'),
} satisfies Info
