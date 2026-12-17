/** One filled box in a sketch. */

/** How much of the text or accent colour to use. */
type Ink = { accent?: boolean; opacity?: number }

const Box = ({ at: [x, y, w, h], accent, opacity }: { at: number[] } & Ink) => (
  <rect x={x} y={y} width={w} height={h} fill={accent ? 'var(--accent)' : 'var(--text)'} opacity={opacity} />
)

export default Box
