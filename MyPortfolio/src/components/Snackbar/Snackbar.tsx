/** A small bar, bottom right, with a short message. It closes itself when the line along its bottom edge has shrunk away. */

import type { ReactNode } from 'react'
import './Snackbar.css'

type Props = { children: ReactNode; onDismiss: () => void }

const Snackbar = ({ children, onDismiss }: Props) => (
  <div className="snackbar" role="status">
    {children}
    <button type="button" className="snackbar__close" aria-label="Dismiss" onClick={onDismiss}>
      ×
    </button>
    <span className="snackbar__timer" aria-hidden="true" onAnimationEnd={onDismiss} />
  </div>
)

export default Snackbar
