/** Asking the AI a question and reading its answer as it's written. Unlocked, it goes to PennyPinch's
 *  POST /api/chat, which can query my bank data; otherwise to the public one, which can't. */
import { perform, type Call, type Done } from './pageControl'
import { API } from './api'
import { ALL_PAGES } from './pages'
import type { PageText } from './readPage'

const TOO_SOON: Done = { result: 'Not done: one at a time, using the new numbers.', failed: true }
const WORD_MS = 22 // Gemini sends about 20 words at a time; this spreads them out

/** A chart the AI asked for; the figures come from its database query. */
export type ChatChart = { kind: 'bar' | 'line'; title: string; points: { x: string; y: number }[] }

/** Something the AI asks the site to show: one of its pages, or something on PennyPinch. */
export type PageAction =
  | { show: 'page'; path: string }
  | { show: 'dates'; from: string; to: string }
  | { show: 'transaction'; id: number; position: number } // its place in the newest-first list

/** One piece of an answer, in the order it arrived. */
export type ChatPart =
  // A reply starts; `model` is who writes it (only I'm told). `again`: the last one was cut off, so this replaces it.
  | { type: 'model'; model?: string; again: boolean }
  | { type: 'text'; text: string }
  | { type: 'query'; sql: string } // a database query it ran
  | { type: 'code'; code: string } // Python it ran on Google's machines
  | ({ type: 'chart' } & ChatChart)
  | { type: 'image'; mime_type: string; data: string } // a plot from that Python, base64
  | ({ type: 'page' } & PageAction)
  | { type: 'doing'; text: string } // what it's busy with; the next piece takes its place
  | { type: 'did'; text: string } // something it read, pressed, typed or picked
  | { type: 'pin' } // it was asked about my money: offer to unlock it
  | { type: 'error'; message: string }

/** The server pausing for the browser: what to do, and the AI's steps to send back with the results. */
type Act = { type: 'act'; calls: Call[]; steps: object[] }

/** An answer so far; `models` are the ones that wrote it, in order. */
type Answer = { parts: ChatPart[]; models: string[] }

/** A question and its answer. `before` is the answer as it was when the latest reply started. */
export type ChatTurn = Answer & { question: string; before?: Answer }

/** "gemini-3.5-flash-lite" as "Gemini 3.5 Flash Lite". */
export const modelName = (id: string) =>
  id.replace(/-it$/, '').replaceAll('-', ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase())

/** A turn with a piece added to its answer. A model is only noted, once each time it changes, and
 *  drops what a cut-off reply left behind. */
export function addToTurn(turn: ChatTurn, part: ChatPart): ChatTurn {
  if (part.type !== 'model') return { ...turn, parts: addPart(turn.parts, part) }
  const before = (part.again && turn.before) || { parts: turn.parts, models: turn.models }
  const isNew = part.model && part.model !== before.models.at(-1)
  return { ...turn, ...before, before, models: isNew ? [...before.models, part.model!] : before.models }
}

/** Add a piece to an answer, joining it to the text before it if both are text. */
function addPart(parts: ChatPart[], part: ChatPart): ChatPart[] {
  const last = parts.at(-1)
  if (last?.type === 'doing') return addPart(parts.slice(0, -1), part)
  if (part.type !== 'text' || last?.type !== 'text') return [...parts, part]
  return [...parts.slice(0, -1), { type: 'text', text: last.text + part.text }]
}

/** Earlier turns as plain text, with the queries behind them so a follow-up can build on those. */
const asHistory = (turns: ChatTurn[]) =>
  turns.map(({ question, parts }) => ({
    question,
    answer: parts.map((p) => (p.type === 'text' ? p.text : '')).join(''),
    sql: parts.flatMap((p) => (p.type === 'query' ? [p.sql] : [])),
  }))

/** The same parts with text let out a word at a time, at a steady pace. */
export async function* wordByWord(parts: AsyncIterable<ChatPart>, signal: AbortSignal): AsyncGenerator<ChatPart> {
  for await (const part of parts) {
    if (part.type !== 'text') {
      yield part
      continue
    }
    for (const text of part.text.match(/\s*\S+\s*/g) ?? [part.text]) {
      if (signal.aborted) return
      yield { type: 'text', text }
      // A hidden tab's timers run once a second, so don't wait there.
      if (!document.hidden) await new Promise((done) => setTimeout(done, WORD_MS))
    }
  }
}

/** Read the pages the AI asks for, and say what came of it. */
async function* readFor(call: Call, read: (paths: string[]) => Promise<PageText[]>): AsyncGenerator<ChatPart, Done> {
  const wanted = new Set([call.arguments.paths].flat())
  const pages = ALL_PAGES.filter(({ path }) => wanted.delete(path)) // which leaves the ones there aren't
  const missing = [...wanted].map((path) => `There is no page ${path}. Use the paths in \`pages\`.`)
  if (!pages.length) return { result: missing.join('\n') || 'Say which pages.', failed: true }
  const which = pages.length === 1 ? pages[0].name : `${pages.length} pages`
  yield { type: 'doing', text: `Reading ${which}` }
  const texts = (await read(pages.map(({ path }) => path))).map(({ path, text }) => `Page ${path}:\n${text}`)
  return { result: [...texts, ...missing].join('\n\n'), failed: false, did: `Read ${which}` }
}

/** Ask a question; yields the answer piece by piece, doing what the AI asks on the page along the
 *  way. `read` gets the words of other pages. Aborting `signal` stops it. */
export async function* ask(
  question: string,
  earlier: ChatTurn[],
  page: object,
  read: (paths: string[]) => Promise<PageText[]>,
  unlocked: boolean,
  signal: AbortSignal,
): AsyncGenerator<ChatPart> {
  const form = { question, history: JSON.stringify(asHistory(earlier)), page: JSON.stringify(page) }
  let act: Act | undefined
  let results: object[] = []
  do {
    const resumed = act && { steps: JSON.stringify(act.steps), results: JSON.stringify(results) }
    act = undefined
    for await (const part of send(unlocked ? '/api/chat' : '/api/public/chat', { ...form, ...resumed }, signal)) {
      if (part.type === 'act') act = part
      else yield part
    }
    results = []
    for (const [i, call] of (act?.calls ?? []).entries()) {
      if (signal.aborted) return
      // Scrolling to something on another page starts by opening that page.
      const path = call.name === 'scroll_to' && !i ? String(call.arguments.path) : location.pathname
      if (path !== location.pathname) yield { type: 'page', show: 'page', path }
      // The controls are numbered afresh after each action, so a second one could hit the wrong thing.
      const { result, failed, did } =
        call.name === 'read_pages' ? yield* readFor(call, read) : i ? TOO_SOON : await perform(call)
      if (did) yield { type: 'did', text: did }
      results.push({ call_id: call.id, name: call.name, result, failed })
    }
  } while (act)
}

/** One request to the chat; yields the events of its reply. */
async function* send(path: string, form: Record<string, string>, signal: AbortSignal): AsyncGenerator<ChatPart | Act> {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    credentials: 'include',
    redirect: 'manual',
    body: new URLSearchParams(form), // a form: JSON would need a CORS preflight, which Access refuses
    signal,
  })
  if (response.status === 503) throw new Error('the chat is switched off')
  if (response.status === 429) throw new Error('too many questions for now, try again later')
  if (!response.ok || !response.body) throw new Error(`chat: ${response.status || 'redirected to login'}`)
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let waiting = '' // text received that isn't a whole event yet
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    const events = (waiting + value).split('\n\n')
    waiting = events.pop()!
    for (const event of events) yield JSON.parse(event.slice('data: '.length)) as ChatPart | Act
  }
}
