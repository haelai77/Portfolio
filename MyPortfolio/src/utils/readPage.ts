/** Turns whatever is on a page into text for the AI. Nothing is written per page or component: words
 *  are read as they are, and things without words (charts, sliders, pictures) are named in brackets.
 *
 *  What's hidden is read too, so a page can hold more for the AI than it shows. Anything marked
 *  `data-read-skip` is left out, for words the page has twice.
 *
 *  Other pages than the open one are drawn out of sight first (App does that), read, and cleared away. */

const PAGE_TEXT_MAX = 16_000 // characters of a page the AI gets
const LOAD_MS = 8000 // for a page to load before it's read as it is
const CHECK_MS = 100
const STEADY = 3 // checks in a row that find it loaded, as one thing loading can lead to another

export type PageText = { path: string; text: string }

const CHARTS = ['pie', 'line', 'area', 'bar', 'scatter', 'radar'] // as Recharts names them in its classes

/** What to call an element that words alone don't show, or nothing. */
export function nameOf(el: Element): string | null {
  if (el.matches('.recharts-wrapper')) {
    const kinds = CHARTS.filter((kind) => el.querySelector(`.recharts-${kind}`))
    return `${kinds.join(' and ')} chart`
  }
  const label = el.getAttribute('aria-label') ?? el.getAttribute('alt')
  if (el instanceof HTMLInputElement) {
    const value = /checkbox|radio/.test(el.type) ? (el.checked ? 'ticked' : 'not ticked') : el.value || 'empty'
    return `${el.type} input${label ? ` ${label}` : ''}: ${value}`
  }
  if (el instanceof HTMLCanvasElement) return label ?? 'drawing'
  return label
}

/** The page on screen. */
export const openPage = () => document.querySelector<HTMLElement>('[data-page]:not(.unseen-page)')!

/** The text of a page, a line per block. Works on one drawn out of sight. */
export function readPage(root: Element): string {
  let text = ''
  const read = (node: Node) => {
    if (node instanceof Text) text += node.data
    if (!(node instanceof Element) || node.matches('[aria-hidden=true], [data-read-skip], style, script')) return
    const { display } = getComputedStyle(node)
    text += display.startsWith('inline') ? '' : display === 'table-cell' ? ' ' : '\n'
    const name = nameOf(node)
    if (name) text += ` [${name}] `
    if (!node.matches('.recharts-wrapper')) node.childNodes.forEach(read) // a chart's own text is only axis labels
  }
  read(root)
  return text.replace(/[^\S\n]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, PAGE_TEXT_MAX)
}

const pageAt = (path: string) => document.querySelector(`[data-page="${CSS.escape(path)}"]`)

/** Wait until a page is drawn and nothing on it is `aria-busy`. Says whether that came within `ms`. */
export async function loaded(path: string, signal: AbortSignal, ms = LOAD_MS): Promise<boolean> {
  const giveUp = Date.now() + ms
  let steady = 0
  while (steady < STEADY) {
    if (signal.aborted || Date.now() > giveUp) return false
    await new Promise((done) => setTimeout(done, CHECK_MS))
    const page = pageAt(path)
    steady = page?.childElementCount && !page.querySelector('[aria-busy=true]') ? steady + 1 : 0
  }
  return true
}

/** The text of any pages. `draw` draws those that aren't open out of sight, and clears them away when given none. */
export async function readPages(paths: string[], draw: (paths: string[]) => void, signal: AbortSignal): Promise<PageText[]> {
  draw(paths)
  try {
    const whole = await Promise.all(paths.map((path) => loaded(path, signal)))
    return paths.map((path, i) => {
      const page = pageAt(path)
      return { path, text: `${page ? readPage(page) : ''}${whole[i] ? '' : '\n[Some of this page did not load.]'}` }
    })
  } finally {
    draw([])
  }
}
