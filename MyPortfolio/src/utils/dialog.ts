/** Shared behaviour for the site's popups. */

import type { MouseEvent } from 'react'

/** Close a popup when the click is on the page behind it. */
export function closeOutside({ target, currentTarget, clientX: x, clientY: y }: MouseEvent<HTMLDialogElement>) {
  if (target !== currentTarget) return
  const box = currentTarget.getBoundingClientRect()
  if (x < box.left || x > box.right || y < box.top || y > box.bottom) currentTarget.close()
}
