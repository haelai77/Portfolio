/** A page's index: jumps to its sections and marks the one being read. It stays beside the page as it scrolls where there is
 *  room (the page leaves some with the `page--indexed` class). Where there isn't, a slim bar takes its place once the page has
 *  scrolled that far: the section being read, which opens the list. */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './SectionIndex.css'

/** Where a line of the index leads: the id of the element, and what to call it. */
type Place = { id: string; title: string }

type Props = {
  sections: (Place & { parts?: Place[] })[]
  /** Where the arrow goes when this is the bar along the top; beside the page, the sticky bar has it. */
  back?: { to: string; label: string }
}

const READING = 120 // a section counts as being read once its top is this far down the page
const JUMP_MS = 1000 // longer than any jump takes
const SETTLE_MS = 5000 // a page has its full height by then
const EVENTS = ['wheel', 'touchmove', 'pointerdown', 'keydown'] // the visitor takes over

/** The index; see the module docstring. */
const SectionIndex = ({ sections, back }: Props) => {
  const nav = useRef<HTMLElement>(null)
  const jumped = useRef(-JUMP_MS)
  const [at, setAt] = useState(sections[0].id)
  const [stuck, setStuck] = useState(false) // at the top of the page, so the bar shows
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const page = nav.current!.closest('[data-page]')!
    const ids = sections.flatMap(({ id, parts = [] }) => [id, ...parts.map((part) => part.id)])
    /** Mark the last section to have passed the reading line. Over the end of the page the line slides to the bottom, so the
     *  last sections, which can't scroll up to it, get their turn. */
    const follow = () => {
      const reached = nav.current!.getBoundingClientRect().top <= page.getBoundingClientRect().top + 1
      setStuck(reached)
      if (!reached) setOpen(false)
      if (performance.now() - jumped.current < JUMP_MS) return // a jump marks where it is going, not what it passes
      const { scrollTop, clientHeight, scrollHeight } = page
      const left = scrollHeight - clientHeight - scrollTop
      const line = page.getBoundingClientRect().top + READING + Math.max(0, clientHeight - READING - 2 * left)
      const read = ids.filter((id) => document.getElementById(id)!.getBoundingClientRect().top < line)
      setAt(read.at(-1) ?? ids[0])
    }
    /** Scrolling by hand ends a jump. */
    const takeOver = () => (jumped.current = -JUMP_MS)
    page.addEventListener('scroll', follow, { passive: true })
    page.addEventListener('wheel', takeOver, { passive: true })
    page.addEventListener('touchmove', takeOver, { passive: true })
    return () => {
      page.removeEventListener('scroll', follow)
      page.removeEventListener('wheel', takeOver)
      page.removeEventListener('touchmove', takeOver)
    }
  }, [sections])

  // An address with a section in it, such as …/chinese-practice-anki#voice, opens there. The page still grows while its
  // pictures and diagrams load, so stay at the section until it is done or the visitor scrolls.
  useEffect(() => {
    const target = location.hash && !nav.current!.closest('[inert]') && document.getElementById(location.hash.slice(1))
    if (!target) return
    const watch = new ResizeObserver(() => target.scrollIntoView({ behavior: 'instant' }))
    watch.observe(target.parentElement!)
    const stop = () => {
      watch.disconnect()
      clearTimeout(done)
      EVENTS.forEach((event) => removeEventListener(event, stop))
    }
    // In a tab that was opened in the background nothing is laid out until the visitor looks at it.
    const settle = () => (document.hidden ? (done = setTimeout(settle, SETTLE_MS)) : stop())
    let done = setTimeout(settle, SETTLE_MS)
    EVENTS.forEach((event) => addEventListener(event, stop, { passive: true }))
    return stop
  }, [])

  // An open list closes on Escape, or on a press anywhere else.
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !nav.current!.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [open])

  /** Go to a section, taking the keyboard along. */
  const jump = (id: string) => {
    const target = document.getElementById(id)!
    jumped.current = performance.now()
    setAt(id)
    setOpen(false)
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  /** A line of the index, marked if it is where you are or holds it. */
  const button = ({ id, title }: Place, parts: Place[] = []) => (
    <button type="button" aria-current={[id, ...parts.map((part) => part.id)].includes(at) ? 'location' : undefined} onClick={() => jump(id)}>
      {title}
    </button>
  )

  const now = sections.findIndex(({ id, parts = [] }) => [id, ...parts.map((part) => part.id)].includes(at))

  return (
    <nav ref={nav} className="section-index" data-stuck={stuck} data-open={open} aria-label="On this page">
      <div className="section-index__bar">
        {back ? (
          <Link className="section-index__back" to={back.to} aria-label={`Back to ${back.label}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7.5 3L2.5 8l5 5" /></svg>
          </Link>
        ) : null}
        <button type="button" className="section-index__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <strong>{sections[now].title}</strong>
          <span>{now + 1} of {sections.length}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" /></svg>
        </button>
      </div>
      <ul>
        {sections.map(({ parts = [], ...section }) => (
          <li key={section.id}>
            {button(section, parts)}
            {parts.length ? <ul>{parts.map((part) => <li key={part.id}>{button(part)}</li>)}</ul> : null}
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default SectionIndex
