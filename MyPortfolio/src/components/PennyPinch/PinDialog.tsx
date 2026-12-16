/** The PIN prompt shown before real amounts appear. Six digit boxes; the PIN is checked by the
 *  server, and the dialog closes only when it says yes. */

import { useEffect, useRef, useState } from 'react'
import { closeOutside } from '@utils/dialog'
import { revealAmounts, type RevealAnswer } from '@utils/pennypinch/api'
import './PennyPinch.css'

const LENGTH = 6

const MESSAGES: Record<Exclude<RevealAnswer, 'ok'>, string> = {
  wrong: 'Wrong PIN.',
  locked: 'Too many wrong PINs. Try again in a few minutes.',
  unset: 'No PIN is set on the server, so amounts stay hidden.',
}

type Props = { onUnlock: () => void; onClose: () => void }

/** A modal asking for the PIN; calls onUnlock once the server accepts it. */
const PinDialog = ({ onUnlock, onClose }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [message, setMessage] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const closed = useRef(false) // cancelled: an answer still on its way must not show the amounts

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  // Focus the first box on opening and after a wrong PIN (once the boxes are enabled again).
  useEffect(() => {
    if (!checking) boxes.current[0]?.focus()
  }, [checking])

  /** Ask the server about the PIN; on a no, clear the boxes and say why. */
  const check = async (pin: string) => {
    setChecking(true)
    try {
      const answer = await revealAmounts(pin)
      if (closed.current) return
      if (answer === 'ok') return onUnlock()
      setMessage(MESSAGES[answer])
    } catch (e) {
      setMessage(`Couldn't check the PIN (${(e as Error).message}).`)
    } finally {
      setChecking(false)
    }
    setDigits(Array(LENGTH).fill(''))
  }

  /** Put the typed digits (one, or a pasted run) from box i onwards; check once all are filled. */
  const type = (i: number, text: string) => {
    const typed = text.replace(/\D/g, '').slice(0, LENGTH - i).split('')
    if (!typed.length) return
    const next = [...digits]
    typed.forEach((d, k) => (next[i + k] = d))
    setDigits(next)
    setMessage(null)
    const filled = next.every(Boolean)
    if (filled) check(next.join(''))
    else boxes.current[Math.min(i + typed.length, LENGTH - 1)]?.focus()
  }

  /** Backspace clears this box, or steps back to the one before when it's already empty. */
  const back = (i: number) => {
    const next = [...digits]
    const at = next[i] ? i : Math.max(0, i - 1)
    next[at] = ''
    setDigits(next)
    boxes.current[at]?.focus()
  }

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="pin-title" onClick={closeOutside} onClose={() => {
        closed.current = true
        onClose()
      }}
    >
      <p id="pin-title" className="pin-dialog__title">
        Enter PIN to show amounts
      </p>
      <div className="pin-dialog__boxes">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              boxes.current[i] = el
            }}
            className="pin-dialog__box"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={LENGTH}
            aria-label={`Digit ${i + 1}`}
            value={d}
            disabled={checking}
            onFocus={(e) => e.target.select()} // typing replaces the digit already there
            onChange={(e) => type(i, e.target.value.slice(d.length) || e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Backspace') {
                e.preventDefault()
                back(i)
              }
            }}
          />
        ))}
      </div>
      <p className="pin-dialog__message" role="alert">
        {message}
      </p>
      <button type="button" className="btn btn--ghost pin-dialog__cancel" onClick={() => dialog.current?.close()}>
        Cancel
      </button>
    </dialog>
  )
}

export default PinDialog
