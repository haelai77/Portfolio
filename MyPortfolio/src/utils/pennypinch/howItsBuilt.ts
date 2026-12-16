/** What "How it's built" says: the parts of PennyPinch, how they connect, and the routes through them. The facts come from
 *  the PennyPinchForecast repo, so change them when that changes. Positions are for the 1200 x 700 diagram. */

type Point = [number, number]

/** Who runs a group of parts. */
export type Zone = { name: string; logo?: string; at: [x: number, y: number, w: number, h: number] }
/** `icon` is a logo in assets/techIcons, or one of the drawn ones in ArchitectureDiagram. */
export type Part = { name: string; note: string; icon: string; at: [x: number, y: number, w: number, h?: number] }
export type Link = { along: Point[]; bothWays?: boolean }
export type Route = { name: string; points: string[]; parts: string[]; links: string[] }

export const ZONES: Zone[] = [
  { name: 'On GitHub Pages', logo: 'react', at: [0, 100, 186, 240] },
  { name: 'Cloudflare', logo: 'cloudflare', at: [216, 100, 340, 240] },
  { name: 'Docker on Oracle Cloud', logo: 'docker', at: [600, 100, 280, 360] },
  { name: 'Postgres on Neon', logo: 'neon', at: [960, 100, 240, 360] },
  { name: 'GitHub', logo: 'github-actions', at: [0, 550, 480, 140] },
  { name: 'My accounts', at: [570, 550, 310, 140] },
  { name: 'Oracle storage', at: [960, 550, 240, 140] },
]

export const PARTS: Record<string, Part> = {
  me: { name: 'Me', note: 'Logged in', icon: 'person', at: [14, 146, 158] },
  you: { name: 'You', note: 'Just visiting', icon: 'eye', at: [14, 246, 158] },
  access: { name: 'Access', note: 'Checks it’s me', icon: 'lock', at: [230, 146, 172] },
  open: { name: 'Public path', note: 'No login needed', icon: 'unlocked', at: [230, 246, 172] },
  tunnel: { name: 'Tunnel', note: 'No open ports', icon: 'cloudflare', at: [438, 146, 106, 176] },
  gemini: { name: 'Gemini', note: 'Answers questions', icon: 'spark', at: [650, 0, 206] },
  api: { name: 'Private API', note: 'Checks the login again', icon: 'fastapi', at: [614, 146, 252] },
  preview: { name: 'Public API', note: 'Hides amounts and names', icon: 'fastapi', at: [614, 246, 252] },
  sync: { name: 'Sync and forecast', note: 'Rules and a forecast model', icon: 'python', at: [614, 366, 252] },
  views: { name: 'Safe views', note: 'Read-only, no tokens', icon: 'shield', at: [976, 146, 208] },
  tables: { name: 'Main tables', note: 'Tokens encrypted', icon: 'neon', at: [976, 306, 208] },
  actions: { name: 'Actions', note: 'Lint and test', icon: 'github-actions', at: [16, 596, 200] },
  image: { name: 'Image', note: 'The packaged app', icon: 'docker', at: [264, 596, 200] },
  banks: { name: 'Banks', note: 'TrueLayer', icon: 'bank', at: [580, 596, 140] },
  stocks: { name: 'Stocks', note: 'Trading 212', icon: 'chart', at: [728, 596, 144] },
  backup: { name: 'Nightly backup', note: 'Only I have the key', icon: 'save', at: [976, 596, 208] },
}

export const LINKS: Record<string, Link> = {
  'me-access': { along: [[172, 184], [228, 184]] },
  'you-open': { along: [[172, 284], [228, 284]] },
  'access-tunnel': { along: [[402, 184], [436, 184]] },
  'open-tunnel': { along: [[402, 284], [436, 284]] },
  'tunnel-api': { along: [[544, 184], [612, 184]] },
  'tunnel-preview': { along: [[544, 284], [612, 284]] },
  'api-gemini': { along: [[835, 146], [835, 78]], bothWays: true },
  'preview-gemini': { along: [[612, 306], [578, 306], [578, 38], [648, 38]], bothWays: true },
  'api-views': { along: [[866, 170], [974, 170]] },
  'api-tables': { along: [[866, 200], [915, 200], [915, 330], [974, 330]] },
  'preview-tables': { along: [[866, 284], [895, 284], [895, 350], [974, 350]] },
  'sync-tables': { along: [[866, 404], [915, 404], [915, 368], [974, 368]] },
  'accounts-sync': { along: [[740, 550], [740, 444]] },
  'actions-image': { along: [[216, 634], [262, 634]] },
  'image-vm': { along: [[464, 634], [525, 634], [525, 430], [598, 430]] },
  'tables-backup': { along: [[1080, 382], [1080, 594]] },
}

/** Words beside the links they describe: where each ends or is centred. */
export const LABELS: { text: string; at: Point; anchor: 'middle' | 'end'; links: string[] }[] = [
  { text: 'The server connects out to Cloudflare,', at: [554, 364], anchor: 'end', links: ['tunnel-api', 'tunnel-preview'] },
  { text: 'so it has no open ports', at: [554, 383], anchor: 'end', links: ['tunnel-api', 'tunnel-preview'] },
  { text: 'AI’s SQL', at: [922, 160], anchor: 'middle', links: ['api-views'] },
  { text: 'Deploys from main', at: [513, 510], anchor: 'end', links: ['image-vm'] },
  { text: 'Every 6 hours', at: [730, 510], anchor: 'end', links: ['accounts-sync'] },
  { text: 'Every night', at: [1070, 510], anchor: 'end', links: ['tables-backup'] },
]

export const ROUTES: Route[] = [
  {
    name: 'When I use it',
    points: [
      'Cloudflare Access handles the login and only lets my email through.',
      'Requests then go down a Cloudflare Tunnel. The server opens that connection itself, so it has no open ports to attack.',
      'The API checks Cloudflare’s signature on every request, so anything that got around Cloudflare would still be refused.',
      'When I ask the AI about my spending, its SQL runs with a read-only database login: one query at a time, five seconds, 1,000 rows at most. That login can’t see bank tokens.',
      'The PIN on this page only stops people reading over my shoulder. It isn’t what protects the data. The login is.',
    ],
    parts: ['me', 'access', 'tunnel', 'api', 'gemini', 'views', 'tables'],
    links: ['me-access', 'access-tunnel', 'tunnel-api', 'api-gemini', 'api-views', 'api-tables'],
  },
  {
    name: 'When you use it',
    points: [
      'Without a login you can only reach the public API, through the same Cloudflare Tunnel.',
      'It takes out amounts, names and dates before it sends anything, and this page fills the gaps with made-up numbers.',
      'You can chat to the AI about me and this site. That chat has no way into the database, so it has no bank data to give away.',
    ],
    parts: ['you', 'open', 'tunnel', 'preview', 'gemini', 'tables'],
    links: ['you-open', 'open-tunnel', 'tunnel-preview', 'preview-gemini', 'preview-tables'],
  },
  {
    name: 'Bank sync',
    points: [
      'Every six hours the server fetches new transactions from my banks through open banking (TrueLayer), and from Trading 212.',
      'Bank tokens are encrypted before they’re saved.',
      'A rules engine and Chronos-2, a time series model from Amazon, both forecast the next 30 days on the same server.',
    ],
    parts: ['banks', 'stocks', 'sync', 'tables'],
    links: ['accounts-sync', 'sync-tables'],
  },
  {
    name: 'Deploys and backups',
    points: [
      'Every push is linted and tested against a throwaway database.',
      'A push to main also builds a Docker image and deploys it with Oracle Run Command, so the server needs no SSH access.',
      'Each night an encrypted copy of the database goes to separate storage.',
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
