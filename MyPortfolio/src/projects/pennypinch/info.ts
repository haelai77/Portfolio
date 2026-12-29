import type { Info } from '@utils/pages'

export default {
  path: '/projects/pennypinch',
  name: 'PennyPinch',
  summary: 'Personal finance app that forecasts my bank balance 30 days ahead from live open-banking data.',
  card: 'Personal finance transaction aggregator with a 30-day balance forecast, built on Open Banking data, a rules engine and the Chronos-2 model.',
  madeWith: 'Python, FastAPI, PostgreSQL, React, TypeScript, Docker',
  sharedAs: '/projects/pennypinch#how-its-built',
  menu: true,
  order: 110,
  view: () => import('./PennyPinch'),
} satisfies Info
