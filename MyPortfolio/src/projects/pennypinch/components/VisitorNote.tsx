/** What a visitor sees first on PennyPinch: that the stats are private, and where to see how it's built. */

import { useEffect, useRef, useState } from 'react'
import { closeOutside } from '@utils/dialog'
import { showHowItsBuilt } from '../data/howItsBuilt'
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
      aria-labelledby="visitor-note-text"
      onClose={() => setClosed(true)}
      onClick={closeOutside}
    >
      <p id="visitor-note-text" className="visitor-note__text">
        Sorry, the stats on this page are private and secured with Cloudflare Access. You can see how it's built and
        deployed below, though!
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
