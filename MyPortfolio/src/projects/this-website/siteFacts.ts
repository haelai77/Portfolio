/** This website's diagram, code and tables. The facts come from the site's own code and its API's, so change them when those
 *  change. */

import type { Plan } from '@utils/diagram'

export const PLAN: Plan = {
  size: [900, 340],
  zones: [
    { name: 'Browser', logo: 'react', at: [1, 1, 206, 190] },
    { name: 'Cloudflare', logo: 'cloudflare', at: [257, 1, 330, 190] },
    { name: 'Docker on Oracle Cloud', logo: 'docker', at: [637, 1, 262, 190] },
    { name: 'GitHub Pages', logo: 'github-actions', at: [1, 231, 206, 108] },
    { name: 'Google', at: [257, 231, 330, 108] },
    { name: 'Neon', logo: 'neon', at: [637, 231, 262, 108] },
  ],
  parts: {
    files: { name: 'Site files', note: 'On GitHub Pages', icon: 'typescript', at: [14, 266, 180] },
    site: { name: 'The site', note: 'Draws every page', icon: 'react', at: [14, 42, 180] },
    workers: { name: 'Workers', note: 'Paint the scenery', icon: 'chip', at: [14, 116, 180] },
    open: { name: 'Public path', note: 'No login needed', icon: 'unlocked', at: [270, 42, 172] },
    access: { name: 'Access', note: 'Cloudflare’s login', icon: 'lock', at: [270, 116, 172] },
    tunnel: { name: 'Tunnel', note: 'No open ports', icon: 'cloudflare', at: [474, 42, 102, 134] },
    public: { name: 'Public API', note: 'Nothing private', icon: 'fastapi', at: [651, 42, 234] },
    private: { name: 'Private API', note: 'Checks the login again', icon: 'fastapi', at: [651, 116, 234] },
    gemini: { name: 'Gemini', note: 'Writes the chat’s answers', icon: 'spark', at: [270, 266, 306] },
    database: { name: 'Postgres', note: 'Goals and bank data', icon: 'neon', at: [651, 266, 234] },
  },
  links: {
    'files-site': { along: [[104, 231], [104, 193]] },
    'site-open': { along: [[194, 62], [268, 62]] },
    'site-access': { along: [[194, 84], [232, 84], [232, 146], [268, 146]] },
    'open-tunnel': { along: [[442, 72], [472, 72]] },
    'access-tunnel': { along: [[442, 146], [472, 146]] },
    'tunnel-public': { along: [[576, 72], [649, 72]] },
    'tunnel-private': { along: [[576, 146], [649, 146]] },
    'api-gemini': { along: [[680, 193], [680, 211], [423, 211], [423, 229]], bothWays: true },
    'api-database': { along: [[768, 193], [768, 229]], bothWays: true },
  },
  labels: [],
}

/** The order to read the parts in on a phone. */
export const STEPS = ['files', 'site', 'workers', 'open', 'access', 'tunnel', 'public', 'private', 'database', 'gemini']

/** A project's info.ts and the list it joins, cut down from the real ones. */
export const CODE = `// projects/dartboard-detector/info.ts
export default {
  path: '/projects/dartboard-detector',
  name: 'Dartboard Detector',
  summary: 'Object detection with Viola-Jones and …',
  madeWith: 'Python, OpenCV, NumPy',
  order: 180,
  view: () => import('./DartboardDetector'),
}

// utils/pages.ts
const found = import.meta.glob('../projects/*/info.ts', { eager: true, import: 'default' })

export const ALL_PAGES = Object.values(found).sort((a, b) => a.order - b.order)
export const PROJECTS = ALL_PAGES.filter((page) => page.madeWith)`

/** What is made from that list. */
export const USES = [
  ['Menu', 'The pages marked for it'],
  ['Routes', 'Every page, at its own path'],
  ['Projects page', 'Every page that says what it was made with'],
  ['Link previews', 'Each page’s name and summary, written into an HTML file of its own when the site is built'],
  ['Chat', 'Names and summaries, so it can choose which pages to read'],
]

/** The goals endpoints: who can use each, and what it does. */
export const ENDPOINTS = [
  ['GET /api/public/goals', 'Anyone', 'Sends the areas I share and overall totals. A private area is sent as a placeholder, without its actions'],
  ['GET /api/goals', 'Me', 'Sends every action, what is ticked and my progress'],
  ['POST /api/goals/ticks', 'Me', 'Ticks or unticks one action, for today or yesterday'],
]

/** What app/services/goal_periods.py makes of a tick on Wednesday 13 January 2027. The actions are made up. */
export const PERIODS = [
  ['Water the plants', 'Daily', '13 January', '14 January'],
  ['Clean the bike', 'Weekly', '11 January', '18 January'],
  ['Send a postcard', 'Monthly', '1 January', '1 February'],
  ['Build a kite', 'Once', '1 January', 'Never'],
]
