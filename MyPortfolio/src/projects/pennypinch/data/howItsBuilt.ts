/** What "How it's built" says: the parts of PennyPinch, how they connect, and the routes through them. The facts come from
 *  the PennyPinchForecast repo, so change them when that changes. */

import type { Plan } from '@utils/diagram'

export type Route = { name: string; points: string[]; parts: string[]; links: string[] }

export const PLAN: Plan = {
  size: [1200, 440],
  zones: [
    { name: 'Browser', logo: 'react', at: [1, 1, 186, 190] },
    { name: 'Cloudflare', logo: 'cloudflare', at: [216, 1, 340, 190] },
    { name: 'Docker on Oracle Cloud', logo: 'docker', at: [600, 1, 280, 284] },
    { name: 'Postgres on Neon', logo: 'neon', at: [959, 1, 240, 190] },
    { name: 'GitHub', logo: 'github-actions', at: [1, 330, 480, 108] },
    { name: 'Linked accounts', at: [570, 330, 310, 108] },
    { name: 'Oracle storage', at: [959, 330, 240, 108] },
  ],
  parts: {
    me: { name: 'Owner', note: 'Logged in', icon: 'person', at: [14, 42, 158] },
    you: { name: 'Visitor', note: 'Not logged in', icon: 'eye', at: [14, 116, 158] },
    access: { name: 'Access', note: 'Checks the login', icon: 'lock', at: [230, 42, 172] },
    open: { name: 'Public path', note: 'No login needed', icon: 'unlocked', at: [230, 116, 172] },
    tunnel: { name: 'Tunnel', note: 'No open ports', icon: 'cloudflare', at: [438, 42, 106, 134] },
    gemini: { name: 'Gemini', note: 'LLM for the chat', icon: 'spark', at: [300, 214, 206] },
    api: { name: 'Private API', note: 'Verifies the login token', icon: 'fastapi', at: [614, 42, 252] },
    preview: { name: 'Public API', note: 'No amounts or payees', icon: 'fastapi', at: [614, 116, 252] },
    sync: { name: 'Sync and forecast', note: 'Rules engine, Chronos-2', icon: 'python', at: [614, 210, 252] },
    views: { name: 'Read-only views', note: 'Exclude bank tokens', icon: 'shield', at: [975, 42, 208] },
    tables: { name: 'Main tables', note: 'Tokens encrypted', icon: 'neon', at: [975, 116, 208] },
    actions: { name: 'Actions', note: 'Lint and test', icon: 'github-actions', at: [16, 364, 200] },
    image: { name: 'Docker image', note: 'App and model', icon: 'docker', at: [264, 364, 200] },
    banks: { name: 'Banks', note: 'TrueLayer', icon: 'bank', at: [580, 364, 140] },
    stocks: { name: 'Stocks', note: 'Trading 212', icon: 'chart', at: [728, 364, 144] },
    backup: { name: 'Nightly backup', note: 'Encrypted', icon: 'save', at: [975, 364, 208] },
  },
  links: {
    'me-access': { along: [[172, 72], [228, 72]] },
    'you-open': { along: [[172, 146], [228, 146]] },
    'access-tunnel': { along: [[402, 72], [436, 72]] },
    'open-tunnel': { along: [[402, 146], [436, 146]] },
    'tunnel-api': { along: [[544, 66], [612, 66]] },
    'tunnel-preview': { along: [[544, 138], [612, 138]] },
    'api-gemini': { along: [[612, 86], [572, 86], [572, 234], [508, 234]], bothWays: true },
    'preview-gemini': { along: [[612, 160], [588, 160], [588, 254], [508, 254]], bothWays: true },
    'api-views': { along: [[866, 62], [973, 62]] },
    'api-tables': { along: [[866, 84], [920, 84], [920, 130], [973, 130]] },
    'preview-tables': { along: [[866, 146], [973, 146]] },
    'sync-tables': { along: [[866, 240], [920, 240], [920, 162], [973, 162]] },
    'accounts-sync': { along: [[740, 330], [740, 272]] },
    'actions-image': { along: [[216, 394], [262, 394]] },
    'image-vm': { along: [[464, 394], [525, 394], [525, 274], [598, 274]] },
    'tables-backup': { along: [[1080, 176], [1080, 362]] },
  },
  labels: [
    { text: 'Chat SQL', at: [920, 53], anchor: 'middle', links: ['api-views'] },
    { text: 'Deploys from main', at: [513, 314], anchor: 'end', links: ['image-vm'] },
    { text: 'Every 6 hours', at: [730, 313], anchor: 'end', links: ['accounts-sync'] },
    { text: 'Every night', at: [1070, 264], anchor: 'end', links: ['tables-backup'] },
  ],
}

export const ROUTES: Route[] = [
  {
    name: 'Owner access',
    points: [
      'The front end is a static React site hosted on GitHub Pages.',
      'Cloudflare Access handles the login and only admits my account.',
      'The server opens an outbound tunnel to Cloudflare, so it has no open inbound ports.',
      'The API verifies the signature on Cloudflare’s login token for each request.',
      'SQL written by the chat model runs under a read-only database role that cannot read bank tokens, with a limit of five seconds and 1,000 rows per query.',
      'The PIN hides amounts on screen but does not control access, which is handled by the login.',
    ],
    parts: ['me', 'access', 'tunnel', 'api', 'gemini', 'views', 'tables'],
    links: ['me-access', 'access-tunnel', 'tunnel-api', 'api-gemini', 'api-views', 'api-tables'],
  },
  {
    name: 'Visitor access',
    points: [
      'Visitors can only reach the public API, through the same tunnel.',
      'It sends no amounts, payees or transactions. Balances are rescaled from 0 to 1, and recurring payments are given as a number of days ahead.',
      'The page fills in placeholder names and amounts, and blurs the amounts.',
      'The visitor chat answers questions about me and the site, and has no access to the database.',
    ],
    parts: ['you', 'open', 'tunnel', 'preview', 'gemini', 'tables'],
    links: ['you-open', 'open-tunnel', 'tunnel-preview', 'preview-gemini', 'preview-tables'],
  },
  {
    name: 'Bank sync',
    points: [
      'Every six hours the server fetches new transactions from my banks through open banking (TrueLayer), and from Trading 212.',
      'Bank tokens are encrypted before they are stored.',
      'After each sync, a rules engine and Chronos-2, Amazon’s time series model, each forecast the next 30 days on the same server.',
    ],
    parts: ['banks', 'stocks', 'sync', 'tables'],
    links: ['accounts-sync', 'sync-tables'],
  },
  {
    name: 'Deploys and backups',
    points: [
      'GitHub Actions lints the code and runs the tests against a temporary database.',
      'A push to main then builds a Docker image and deploys it with Oracle Run Command, so the server needs no SSH access.',
      'An encrypted copy of the database is saved to separate storage each night.',
    ],
    parts: ['actions', 'image', 'api', 'preview', 'sync', 'tables', 'backup'],
    links: ['actions-image', 'image-vm', 'tables-backup'],
  },
]

export const SECTION_ID = 'how-its-built'

/** Bring the section into view. */
export function showHowItsBuilt() {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  document.getElementById(SECTION_ID)?.scrollIntoView({ behavior })
}

/** Start the page at the section, and stay there while the forecast loads above it, until the reader moves. */
export function openAtHowItsBuilt() {
  const section = document.getElementById(SECTION_ID)
  if (!section?.parentElement) return
  const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  const hold = new ResizeObserver(() => section.scrollIntoView())
  const release = () => {
    hold.disconnect()
    moves.forEach((move) => window.removeEventListener(move, release))
  }
  hold.observe(section.parentElement)
  moves.forEach((move) => window.addEventListener(move, release, { passive: true }))
  return release
}
