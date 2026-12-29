/** This website's drawing: its menu down the side, and the boat sailing past the hills. */

import Box from '@components/ProjectSketches/Box'
import { WIDE } from '@components/ProjectSketches/grid'

const SIDE = 34 // how wide the menu is
const WATER = 60
const STEP = 2

/** A row of hills: how tall they are, how fast they go past, and how strong their ink is. */
const HILLS = [
  { tall: 20, rough: 7, wave: 0.045, speed: 0.1, opacity: 0.16 },
  { tall: 13, rough: 13, wave: 0.075, speed: 0.4, opacity: 0.3 },
]

export const site = (t: number) => {
  const bob = Math.floor(t / 8) % 2
  return (
    <>
      <circle cx="126" cy="22" r="9" fill="var(--accent)" />
      {HILLS.map(({ tall, rough, wave, speed, opacity }) =>
        Array.from({ length: (WIDE - SIDE) / STEP }, (_, i) => {
          const x = i * STEP + Math.floor((t * speed) / STEP) * STEP
          const high = Math.round(tall + rough * Math.sin(x * wave) + rough * 0.6 * Math.sin(x * wave * 2.7 + 1) + 2 * Math.sin(x * 0.9))
          return high > 0 ? <Box key={`${speed} ${i}`} at={[SIDE + i * STEP, WATER - high, STEP, high]} opacity={opacity} /> : null
        }),
      )}
      {[[44, 66, 18], [82, 71, 26], [122, 65, 20], [58, 75, 12], [136, 74, 14]].map(([x, y, w], i) => (
        <Box key={i} at={[SIDE + ((x - SIDE + 400 - Math.floor(t * 0.6)) % (WIDE - SIDE)), y, w, 1]} opacity={0.35} />
      ))}
      <g transform={`translate(0 ${bob})`}>
        <Box at={[87, 40, 2, 20]} />
        <Box at={[90, 42, 12, 4]} accent />
        <Box at={[90, 47, 14, 4]} accent />
        <Box at={[90, 52, 12, 4]} accent />
        <Box at={[74, 59, 34, 3]} />
        <Box at={[77, 62, 28, 2]} />
      </g>
      <rect width={SIDE} height="80" fill="var(--rail)" />
      {[18, 14, 20, 16].map((w, i) => (
        <rect key={i} x="7" y={16 + i * 11} width={w} height="3" fill="var(--on-rail)" opacity={i ? 0.6 : 1} />
      ))}
    </>
  )
}
