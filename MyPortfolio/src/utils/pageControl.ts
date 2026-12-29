/** The chat's hands: numbers the open page's controls for the AI, then clicks, types or picks for it.
 *  The DOM work is Page Agent's page controller; what it may touch is decided here.
 *
 *  Anything inside a `data-agent-off` element is off limits, and so is any link to another site.
 *  Those get no number, and a click that lands on one anyway is stopped before the page hears it. */

import { PageController } from '@page-agent/page-controller'
import { nameOf, openPage } from './readPage'

export type Call = { id: string; name: string; arguments: Record<string, unknown> }
/** What came of a call: `result` for the AI, `did` for the chat (nothing for a look). */
export type Done = { result: string; failed: boolean; did?: string }

const OFF = '[data-agent-off]'
const MAX_TEXT = 12_000
const SETTLE_MS = 500 // for the page to load what a click asked for
const APPEAR_MS = 4000 // for a page just opened to load what it should scroll to
const HEADROOM = '130px' // left above what it scrolls to, for the sticky bar and a chart's heading

let controller: PageController | null = null
let listed = '' // the latest list of controls, as the AI saw it

/** Whether the AI may not touch an element. */
const isOff = (el: Element) => {
  const link = el.closest('a')
  return el.closest(OFF) !== null || (link !== null && link.origin !== location.origin)
}

/** Outline an element for a moment, to show what the AI means. */
const flash = (el: Element) =>
  el.animate([{ outline: '3px solid #8b7cff', outlineOffset: '3px' }, { outline: '3px solid transparent' }], 900)

/** Run something that makes clicks, stopping any on an off-limits element. Yours still work: only
 *  clicks made by code are checked. Says whether one was stopped, and flashes what was pressed. */
async function guarded(action: () => Promise<{ success: boolean; message: string }>) {
  let stopped = false
  const check = (e: MouseEvent) => {
    if (e.isTrusted || !(e.target instanceof Element)) return
    if (isOff(e.target)) {
      stopped = true
      e.preventDefault()
      e.stopImmediatePropagation()
    } else {
      flash(e.target)
    }
  }
  window.addEventListener('click', check, true)
  try {
    return { ...(await action()), stopped }
  } finally {
    window.removeEventListener('click', check, true)
  }
}

/** The page's controls, numbered, with the text around them. */
async function look(): Promise<string> {
  // What's covered is left out, so let it see through the chat to the page beneath.
  const chat = document.querySelector<HTMLElement>('.chat')
  if (chat) chat.style.pointerEvents = 'none'
  controller?.dispose()
  const off = [...document.querySelectorAll('*')].filter(isOff)
  controller = new PageController({ interactiveBlacklist: off, highlightLabelOpacity: 0 })
  try {
    const lines = await controller.updateTree()
    listed = lines.replace(/(?<! \/>)\n(?!\t*\*?\[)/g, ' ') // one line per control, not per scrap of text
    await controller.cleanUpHighlights()
    return `Page ${location.pathname}:\n${listed.slice(0, MAX_TEXT)}`
  } finally {
    if (chat) chat.style.pointerEvents = ''
  }
}

/** Submit the form of the box just typed in, if it has one, as Enter would. */
function pressEnter() {
  const box = document.activeElement
  if (box instanceof HTMLInputElement && !isOff(box)) box.form?.requestSubmit()
}

/** A control's words from the list, where its line reads like `[8]<button type=submit>Save />`. A
 *  bare input takes the words of the line above: the label around it. */
function label(number: number): string {
  const lines = listed.split('\n')
  const at = lines.findIndex((line) => line.trim().replace('*', '').startsWith(`[${number}]`))
  const words = (line = '') => line.match(/(?:aria-label|placeholder)=([^=>]+?)(?= [\w-]+=| ?\/?>)/)?.[1] ?? line.match(/>([^>]+?) \/>$/)?.[1]
  const text = words(lines[at]) ?? words(lines[at - 1])
  return text ? `“${text.slice(0, 40)}”` : 'a control'
}

/** The closest fit for some words on a page: the element that says them and least else. A page's index is left out, as it only
 *  names what is further down. */
function find(page: Element, words: string): HTMLElement | undefined {
  const plain = (text: string | null) => (text ?? '').replace(/[[\]\s]+/g, ' ').trim().toLowerCase()
  const wanted = plain(words.replace(/\[[^\]]*\]/g, '')) || plain(words) // [names] in a line of words aren't on the page
  let best: HTMLElement | undefined
  let shortest = Infinity
  for (const el of page.querySelectorAll<HTMLElement>(':not(nav, nav *)')) {
    for (const text of [plain(el.textContent), plain(nameOf(el))]) {
      if (!wanted || text.length >= shortest || !text.includes(wanted) || !el.getClientRects().length) continue
      best = el
      shortest = text.length
    }
  }
  return best
}

/** Scroll the open page: a screen up or down, to either end, or to some words on it. */
async function scrollTo(path: string, to: string): Promise<Done> {
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const where = to.trim().toLowerCase()
  const { scrollTop, clientHeight, scrollHeight } = openPage()
  const top = { up: scrollTop - clientHeight * 0.8, down: scrollTop + clientHeight * 0.8, top: 0, bottom: scrollHeight }[where]
  if (top !== undefined) {
    const room = top > scrollTop ? scrollHeight - clientHeight - scrollTop : scrollTop
    if (room < 1) return { result: "The page doesn't go any further that way.", failed: true }
    openPage().scrollTo({ top, behavior })
    return { result: 'Scrolled.', failed: false, did: 'Scrolled the page' }
  }
  const giveUp = Date.now() + APPEAR_MS
  let target: HTMLElement | undefined
  while (!(target = openPage().dataset.page === path ? find(openPage(), to) : undefined)) {
    if (Date.now() > giveUp) return { result: `"${to}" isn't on ${path}. Copy a line of its text exactly.`, failed: true }
    await new Promise((done) => setTimeout(done, 100))
  }
  target.style.scrollMarginTop = HEADROOM
  target.scrollIntoView({ block: 'start', behavior })
  flash(target)
  return { result: 'It is on their screen now.', failed: false, did: `Scrolled to “${to.replace(/[[\]]/g, '').slice(0, 40)}”` }
}

/** Do one thing the AI asked for, then show it the page as it is now. */
export async function perform({ name, arguments: args }: Call): Promise<Done> {
  if (document.querySelector('dialog[open]')) return { result: 'A dialog is open for the owner.', failed: true }
  if (name === 'scroll_to') return scrollTo(String(args.path), String(args.to))
  if (name === 'look_at_page') return { result: await look(), failed: false }
  if (!controller) return { result: 'Call look_at_page first.', failed: true }
  const page = controller
  const number = Number(args.number)
  const what = label(number)
  const did = { click: `Pressed ${what}`, type_text: `Set ${what} to ${args.text}`, choose: `Picked ${args.option}` }[name]
  const focused = document.activeElement
  const { success, message, stopped } = await guarded(() => {
    if (name === 'click') return page.clickElement(number)
    if (name === 'type_text') return page.inputText(number, String(args.text))
    return page.selectOption(number, String(args.option))
  })
  if (name === 'type_text' && success) pressEnter()
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true }) // back to your question box
  await new Promise((done) => setTimeout(done, SETTLE_MS))
  if (stopped) return { result: 'That control is off limits: the owner must press it.', failed: true }
  return { result: `${message}\n\n${await look()}`, failed: !success, did: success ? did : undefined }
}
