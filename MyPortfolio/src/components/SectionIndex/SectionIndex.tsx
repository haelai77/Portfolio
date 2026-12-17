/** A page's index: jumps to its sections and marks the one being read. It stays beside the page as it scrolls where there is
 *  room (the page leaves some with the `page--indexed` class), and is a bar along the top where there isn't. */

import { useEffect, useRef, useState } from 'react'
import './SectionIndex.css'

/** Where a line of the index leads: the id of the element, and what to call it. */
type Place = { id: string; title: string }

const READING = 120 // a section counts as being read once its top is this far down the page
const JUMP_MS = 1000 // longer than any jump takes

/** The index; see the module docstring. */
const SectionIndex = ({ sections }: { sections: (Place & { parts?: Place[] })[] }) => {
  const nav = useRef<HTMLElement>(null)
  const jumped = useRef(-JUMP_MS)
  const [at, setAt] = useState(sections[0].id)

  useEffect(() => {
    const page = nav.current!.closest('[data-page]')!
    const ids = sections.flatMap(({ id, parts = [] }) => [id, ...parts.map((part) => part.id)])
    /** Mark the last section to have passed the reading line. Over the end of the page the line slides to the bottom, so the
     *  last sections, which can't scroll up to it, get their turn. */
    const follow = () => {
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

  /** Go to a section, taking the keyboard along. */
  const jump = (id: string) => {
    const target = document.getElementById(id)!
    jumped.current = performance.now()
    setAt(id)
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  /** A line of the index, marked if it is where you are or holds it. */
  const button = ({ id, title }: Place, parts: Place[] = []) => (
    <button type="button" aria-current={[id, ...parts.map((part) => part.id)].includes(at) ? 'location' : undefined} onClick={() => jump(id)}>
      {title}
    </button>
  )

  return (
    <nav ref={nav} className="section-index" aria-label="On this page">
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
