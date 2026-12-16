/** Turns whatever is on a page into text for the AI. Nothing is written per page or component: words
 *  are read as they are, and things without words (charts, sliders, pictures) are named in brackets. */

const CHARTS = ['pie', 'line', 'area', 'bar', 'scatter', 'radar'] // as Recharts names them in its classes

/** What to call an element that words alone don't show, or nothing. */
export function nameOf(el: Element): string | null {
  if (el.matches('.recharts-wrapper')) {
    const kinds = CHARTS.filter((kind) => el.querySelector(`.recharts-${kind}`))
    return `${kinds.join(' and ')} chart`
  }
  const label = el.getAttribute('aria-label') ?? el.getAttribute('alt')
  if (el instanceof HTMLInputElement) return `${el.type} input${label ? ` ${label}` : ''}: ${el.value || 'empty'}`
  if (el instanceof HTMLCanvasElement) return label ?? 'drawing'
  return label
}

/** The text of a page, a line per block. Works on one drawn out of sight. */
export function readPage(root: Element): string {
  let text = ''
  const read = (node: Node) => {
    if (node instanceof Text) text += node.data
    if (!(node instanceof Element) || node.matches('[aria-hidden=true], style, script')) return
    const { display } = getComputedStyle(node)
    text += display.startsWith('inline') ? '' : display === 'table-cell' ? ' ' : '\n'
    const name = nameOf(node)
    if (name) text += ` [${name}] `
    if (!node.matches('.recharts-wrapper')) node.childNodes.forEach(read) // a chart's own text is only axis labels
  }
  read(root)
  return text.replace(/[^\S\n]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim()
}
