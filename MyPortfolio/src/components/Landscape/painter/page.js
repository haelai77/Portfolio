/* The canvas all the painting ends up on. */

/* The canvas being painted, and the brush on it. A part being revealed is first drawn on a spare one. */
export const page = { out: null, g: null, from: 0 } // `from`: the first screen pixel across that can be seen, the rest being behind the side panel
