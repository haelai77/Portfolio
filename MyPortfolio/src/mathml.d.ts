/** MathML tags, which React draws but its types leave out. */

import type { HTMLAttributes } from 'react'

type Tag = HTMLAttributes<Element> & { display?: 'block' | 'inline'; width?: string; accent?: string; mathvariant?: string; stretchy?: string }

declare module 'react' {
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- adding to React's own type needs an interface
    interface IntrinsicElements extends Record<
      | 'math' | 'mi' | 'mn' | 'mo' | 'mtext' | 'mrow' | 'mfrac' | 'msub' | 'msup' | 'msubsup' | 'munder' | 'mover' | 'munderover'
      | 'msqrt' | 'mspace' | 'mtable' | 'mtr' | 'mtd',
      Tag
    > {}
  }
}
