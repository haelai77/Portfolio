/** What a visitor sees first on PennyPinch: whose money it is, and that none of the figures are real. */

import { useEffect, useRef, useState } from 'react'
import { closeOutside } from '@utils/dialog'
import { drawWallet, H, W } from './emptyWallet'
import { showHowItsBuilt } from '@utils/pennypinch/howItsBuilt'
import './VisitorNote.css'

const SEEN_KEY = 'pennypinch-note-seen' // for this browser tab, so it's said once a visit

const STILL_AT = 2.6 // the moment shown when motion is turned off

/** The film of the empty wallet, on a loop while it's on screen. */
const EmptyWallet = () => {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const pen = canvas.current?.getContext('2d')
    if (!pen) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return drawWallet(pen, STILL_AT)
    let next = 0
    let start: number | undefined
    const frame = (now: number) => {
      start ??= now
      drawWallet(pen, (now - start) / 1000)
      next = requestAnimationFrame(frame)
    }
    next = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(next)
  }, [])

  return (
    <canvas ref={canvas} className="empty-wallet" width={W} height={H} role="img" aria-label="A wallet opens and a moth flies off with its only penny" />
  )
}

/** The popup, once a visit; closes on its button or Escape. */
const VisitorNote = () => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [seen, setSeen] = useState(() => sessionStorage.getItem(SEEN_KEY) !== null)

  useEffect(() => {
    const unseen = dialog.current?.closest('.unseen-page') // drawn only for the chat to read
    if (!unseen) dialog.current?.showModal()
  }, [])

  /** Put it away for the rest of the visit. */
  const close = () => {
    sessionStorage.setItem(SEEN_KEY, '1')
    setSeen(true)
  }

  if (seen) return null
  return (
    <dialog
      ref={dialog}
      className="dialog visitor-note"
      aria-labelledby="visitor-note-title"
      onClose={close}
      onClick={closeOutside}
    >
      <EmptyWallet />
      <p id="visitor-note-title" className="visitor-note__title">
        Nosy, aren't you?
      </p>
      <p className="visitor-note__text">
        PennyPinch tracks my own money and forecasts my balance 30 days ahead. Only I get to see the real amounts, so
        every figure here is a made-up placeholder.
      </p>
      <p className="visitor-note__text">Don't bother opening dev tools. There's nothing under the blur but more moths.</p>
      <button type="button" className="btn btn--primary visitor-note__close" onClick={() => dialog.current?.close()}>
        Fine, show me the fake money
      </button>
      <button
        type="button"
        className="btn btn--ghost visitor-note__close"
        onClick={() => {
          dialog.current?.close()
          showHowItsBuilt()
        }}
      >
        How it's built
      </button>
    </dialog>
  )
}

export default VisitorNote
