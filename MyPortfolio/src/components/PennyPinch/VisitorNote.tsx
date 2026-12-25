/** What a visitor sees first on PennyPinch: that it's private, and that none of the figures are real. */

import { useEffect, useRef, useState } from 'react'
import { closeOutside } from '@utils/dialog'
import { showHowItsBuilt } from '@utils/pennypinch/howItsBuilt'
import './VisitorNote.css'

/** The popup, each time the page is opened; closes on its buttons or Escape. */
const VisitorNote = () => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    const unseen = dialog.current?.closest('.unseen-page') // drawn only for the chat to read
    if (!unseen) dialog.current?.showModal()
  }, [])

  if (closed) return null
  return (
    <dialog
      ref={dialog}
      className="dialog visitor-note"
      aria-labelledby="visitor-note-title"
      onClose={() => setClosed(true)}
      onClick={closeOutside}
    >
      <p id="visitor-note-title" className="visitor-note__title">
        PennyPinch is private
      </p>
      <p className="visitor-note__text">
        I use it for my personal finances, so only I can log in, through Cloudflare Access. The blurred figures are
        placeholders, even in dev tools: the real amounts are never sent to your browser.
      </p>
      <button
        type="button"
        className="btn btn--primary visitor-note__close"
        onClick={() => {
          dialog.current?.close()
          showHowItsBuilt()
        }}
      >
        See how it's built
      </button>
      <button type="button" className="btn btn--ghost visitor-note__close" onClick={() => dialog.current?.close()}>
        Continue to the page
      </button>
    </dialog>
  )
}

export default VisitorNote
