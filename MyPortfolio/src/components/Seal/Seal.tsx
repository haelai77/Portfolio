/** My name seal, and the popup it opens: which character is where on it, and what each is made of. */

import { useEffect, useRef, useState } from 'react'
import { closeOutside } from '@utils/dialog'
import stamp from '../../assets/seal.webp'
import smallStamp from '../../assets/seal-small.webp'
import { CHARACTERS, type Character } from './characters'
import './Seal.css'

/** The stamp with a line from each character to the way it's written today. */
const SealDiagram = () => (
  <svg className="seal__diagram" viewBox="0 0 400 250" role="img" aria-label="On the seal, 黎 fills the right side. 佩 is top left and 德 is bottom left.">
    <image href={stamp} x="80" y="5" width="240" height="240" />
    <path d="M50 73h44M50 180h44M350 125h-44" />
    {[
      [26, 73, 2],
      [26, 180, 3],
      [374, 125, 1],
    ].map(([x, y, n]) => (
      <g key={n}>
        <text x={x} y={y + 12} lang="zh">{CHARACTERS[n - 1].now}</text>
        <text className="seal__order" x={x} y={y + 34}>{['Read 1st', 'Read 2nd', 'Read 3rd'][n - 1]}</text>
      </g>
    ))}
  </svg>
)

/** One character today, then as it is on the seal with each of its parts picked out in turn. */
const Parts = ({ now, sound, meaning, parts }: Character) => (
  <section className="seal__character" aria-label={now}>
    <h3><span lang="zh">{now}</span> <small>{sound}</small></h3>
    <p>{meaning}</p>
    <ul>
      {parts.map(({ name, strokes }) => (
        <li key={name}>
          <svg viewBox="-6 -6 112 112" aria-hidden="true">
            {parts.map((part) => <path key={part.name} d={part.strokes} />)}
            <path className="seal__part" d={strokes} />
          </svg>
          {name}
        </li>
      ))}
    </ul>
  </section>
)

/** The stamp itself, as a button, and its popup. */
const Seal = () => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])

  return (
    <>
      <button type="button" className="seal-open" onClick={() => setOpen(true)} aria-label="黎佩德, my Chinese name, as a seal. What it says" title="What does this say?">
        <img src={smallStamp} alt="" width="60" height="60" />
        <span aria-hidden="true">?</span>
      </button>
      {open ? (
        <dialog ref={dialog} className="dialog seal" aria-labelledby="seal-title" onClose={() => setOpen(false)} onClick={closeOutside}>
          <header className="seal__head">
            <h2 id="seal-title">My Chinese name, as a seal</h2>
            <button type="button" className="story__close" onClick={() => dialog.current?.close()} aria-label="Close">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </header>
          <div className="seal__body">
            <div>
              <SealDiagram />
              <p>This says 黎佩德, my Chinese name, in seal script. It became China’s official writing around 221 BC. People stopped writing with it long ago, but it’s still used for seals.</p>
              <p>A seal works like a signature, and painters stamp theirs on a finished picture. On a carved one like this, the characters are cut into the stone, so they stay blank and the rest prints red.</p>
            </div>
            <div>{CHARACTERS.map((character) => <Parts key={character.now} {...character} />)}</div>
          </div>
        </dialog>
      ) : null}
    </>
  )
}

export default Seal
