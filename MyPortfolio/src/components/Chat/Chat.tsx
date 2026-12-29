/** A chat with the AI in a panel over whichever page is open, bottom right. It lives outside the
 *  routes, so the conversation (and an answer still being written) carries on from page to page.
 *
 *  For visitors it's a guide to me and the site. Questions about my money need the same PIN as
 *  PennyPinch's amounts, and hiding those wipes the conversation, which may have figures in it. */

import { memo, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Streamdown, type Components } from 'streamdown/core'
import 'streamdown/styles.css'
import PinDialog from '@projects/pennypinch/components/PinDialog'
import { loginUrl } from '@projects/pennypinch/data/api'
import { addToTurn, ask, modelName, wordByWord, type ChatPart, type ChatTurn, type PageAction } from '@utils/chat'
import { ALL_PAGES, PENNYPINCH } from '@utils/pages'
import { readPage } from '@utils/readPage'
import AgentIcon from './AgentIcon'
import ChatPlot from './ChatPlot'
import './Chat.css'

const MONEY_IDEAS = ['Where did my money go last month?', 'Chart my spending by month', 'Which subscriptions do I pay for?']
const PAGE_IDEAS = ['Sum up this page', ...MONEY_IDEAS.slice(0, 2)]
const GUIDE_IDEAS = ['Who is Leo?', 'What has Leo built?']
const GUIDE_PLACES = ['CV', 'PennyPinch', 'Anki add-on'] // pages it offers to open
const PAGE_TEXT_MAX = 12_000 // characters of a page sent with a question

// Links and pictures in an answer could carry my data to another site, so neither is drawn.
const SAFE: Components = { a: ({ children }) => <>{children}</>, img: () => null }

/** What the AI did to the page, in a few words. */
const moved = (action: PageAction) => {
  switch (action.show) {
    case 'page':
      return `Opened ${ALL_PAGES.find((p) => p.path === action.path)?.name ?? 'a page'}`
    case 'dates':
      return 'Moved the chart'
    case 'transaction':
      return 'Showed you the transaction'
  }
}

/** What it's doing now, from the last piece that arrived. */
const status = (last: ChatPart | undefined) => {
  if (last?.type === 'query' || last?.type === 'chart') return 'Reading the results…'
  if (last?.type === 'code' || last?.type === 'image') return 'Working it out…'
  return 'Thinking…'
}

/** One piece of an answer. `writing` fades words in while the text is still arriving. Memoised so a
 *  new word doesn't redraw the charts above it. */
const Part = memo(({ part, writing }: { part: ChatPart; writing: boolean }) => {
  switch (part.type) {
    case 'text':
      return (
        <Streamdown className="chat__text" components={SAFE} controls={false} animated isAnimating={writing}>
          {part.text}
        </Streamdown>
      )
    case 'query':
    case 'code':
      return (
        <details className="chat__working">
          <summary>{part.type === 'query' ? 'Looked at your data' : 'Ran some Python'}</summary>
          <pre>{part.type === 'query' ? part.sql : part.code}</pre>
        </details>
      )
    case 'chart':
      return <ChatPlot {...part} />
    case 'image':
      return <img className="chat__image" src={`data:${part.mime_type};base64,${part.data}`} alt="Plot drawn by the AI" />
    case 'page':
      return <p className="chat__moved">{moved(part)}</p>
    case 'did':
      return <p className="chat__moved">{part.text}</p>
    case 'pin': // a button
    case 'model': // a line under the answer
      return null // both drawn by the chat
    case 'error':
      return (
        <p className="chat__error" role="alert">
          {part.message}
        </p>
      )
  }
})

type Props = {
  open: boolean
  onClose: () => void
  onAway: () => void // the page was pressed: shrink to the button, without taking the focus from it
  busy: boolean // an answer is being written
  setBusy: (busy: boolean) => void
  owner: boolean // this browser has signed in to PennyPinch
  unlocked: boolean // the PIN was given
  onUnlock: () => void
  onPage: (action: PageAction) => void // the AI wants the site to show something
}

const Chat = ({ open, onClose, onAway, busy, setBusy, owner, unlocked, onUnlock, onPage }: Props) => {
  const { pathname } = useLocation()
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const [draft, setDraft] = useState('')
  const [askingPin, setAskingPin] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const request = useRef<AbortController | null>(null)

  useEffect(() => {
    if (open && !askingPin) input.current?.focus()
  }, [open, askingPin])
  useEffect(() => {
    if (!open) return
    /** Only your own presses count, not the AI's. */
    const press = (e: PointerEvent) => {
      if (e.isTrusted && !panel.current?.contains(e.target as Node)) onAway()
    }
    document.addEventListener('pointerdown', press)
    return () => document.removeEventListener('pointerdown', press)
  }, [open, onAway])
  useEffect(() => {
    if (unlocked) return
    request.current?.abort() // amounts hidden: stop reading and pressing things, and forget it all
    setTurns([])
  }, [unlocked])

  /** For the AI: the text of every page, the open one first. App draws the others out of sight. */
  const describePages = () =>
    [...document.querySelectorAll<HTMLElement>('[data-page]')]
      .map((el) => ({ path: el.dataset.page!, text: readPage(el).slice(0, PAGE_TEXT_MAX) }))
      .map((page) => ({ ...page, name: ALL_PAGES.find((p) => p.path === page.path)?.name, open: page.path === pathname }))

  /** Send a question and add the answer to the conversation as it arrives. */
  const send = async (question: string, withData = unlocked) => {
    if (!question.trim() || busy) return
    const controller = (request.current = new AbortController())
    const add = (part: ChatPart) => {
      if (controller.signal.aborted) return
      setTurns((all) => [...all.slice(0, -1), addToTurn(all.at(-1)!, part)])
    }
    setTurns([...turns, { question, parts: [], models: [] }])
    setDraft('')
    setBusy(true)
    try {
      const answer = ask(question, turns, { pages: describePages() }, withData, controller.signal)
      for await (const part of wordByWord(answer, controller.signal)) {
        if (part.type === 'page') onPage(part)
        add(part)
      }
    } catch (e) {
      if (!controller.signal.aborted) add({ type: 'error', message: `Couldn't get an answer (${(e as Error).message}).` })
    } finally {
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) request.current?.abort()
    else send(draft)
  }

  /** Enter sends; Shift+Enter starts a new line. */
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
    e.preventDefault()
    send(draft)
  }

  /** The PIN was right: if the last question needed it, ask that again, now with the data. */
  const unlock = () => {
    setAskingPin(false)
    onUnlock()
    const last = turns.at(-1)
    if (last?.parts.some((part) => part.type === 'pin')) send(last.question, true)
  }

  const ideas = !unlocked ? GUIDE_IDEAS : pathname === PENNYPINCH ? MONEY_IDEAS : PAGE_IDEAS

  return (
    <section ref={panel} className="chat" inert={!open} data-agent-off aria-label="Assistant" onKeyDown={(e) => e.key === 'Escape' && !askingPin && onClose()}>
      <header className="chat__header">
        <AgentIcon busy={busy} />
        <h2>{unlocked ? 'Ask' : 'Ask about Leo'}</h2>
        {owner && !unlocked && !busy ? (
          <button type="button" className="chat__plain" onClick={() => setAskingPin(true)}>
            Enter PIN
          </button>
        ) : null}
        {turns.length && !busy ? (
          <button type="button" className="chat__plain" onClick={() => setTurns([])}>
            New chat
          </button>
        ) : null}
        <button type="button" className="chat__plain chat__close" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </header>

      {/* Laid out from the bottom, so it stays on the newest text unless scrolled up. */}
      <div className="chat__scroll" tabIndex={0} aria-label="Conversation">
        <div className="chat__turns" aria-live="polite" aria-busy={busy}>
          {turns.length ? null : (
            <div className="chat__ideas">
              {unlocked ? null : (
                <p>
                  Hi! I'm the guide to this site. I can answer questions about Leo, and open any page or project for you.
                </p>
              )}
              {ideas.map((idea) => (
                <button key={idea} type="button" onClick={() => send(idea)}>
                  {idea}
                </button>
              ))}
              {unlocked ? null : (
                <>
                  <p className="chat__places">Or let me take you to a page:</p>
                  {GUIDE_PLACES.map((place) => (
                    <button key={place} type="button" onClick={() => send(`Take me to the ${place} page`)}>
                      {place}
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
          {turns.map((turn, t) => {
            const writing = busy && t === turns.length - 1
            return (
              <article key={t} className="chat__turn">
                <p className="chat__question">{turn.question}</p>
                {turn.parts.map((part, i) => (
                  <Part key={i} part={part} writing={writing && i === turn.parts.length - 1} />
                ))}
                {!unlocked && turn.parts.some((part) => part.type === 'pin') ? (
                  owner ? (
                    <button type="button" className="btn btn--ghost chat__unlock" onClick={() => setAskingPin(true)} disabled={busy}>
                      Enter PIN
                    </button>
                  ) : (
                    <a className="btn btn--ghost chat__unlock" href={loginUrl(`${window.location.origin}${PENNYPINCH}`)}>
                      I'm Leo: log in
                    </a>
                  )
                ) : null}
                {turn.models.length && !writing ? (
                  <p className="chat__model">{turn.models.map(modelName).join(', then ')}</p>
                ) : null}
                {/* A new key with every piece restarts its fade-in, so it only shows during a wait. */}
                {writing ? (
                  <p key={JSON.stringify(turn.parts.at(-1))?.length} className="chat__thinking">
                    <span>{status(turn.parts.at(-1))}</span>
                  </p>
                ) : null}
              </article>
            )
          })}
        </div>
      </div>

      <form className="chat__form" onSubmit={submit}>
        <textarea
          ref={input}
          rows={1}
          aria-label="Your question"
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
        />
        <button type="submit" className="btn btn--primary" disabled={!busy && !draft.trim()}>
          {busy ? 'Stop' : 'Send'}
        </button>
      </form>
      {askingPin ? <PinDialog onUnlock={unlock} onClose={() => setAskingPin(false)} /> : null}
    </section>
  )
}

export default Chat
