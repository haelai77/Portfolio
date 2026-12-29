/** The image compressor’s drawing. */

import Box from '@components/ProjectSketches/Box'

/** How dark the picture of two mountains and a sun is, from 0 to 4. */
const shade = (x: number, y: number) => {
  if (y > 6 + Math.abs(x - 27) * 0.62) return 4
  if (y > 9 + Math.abs(x - 12) * 0.5) return 3
  return Math.hypot(x - 8, y - 4) < 2.6 ? 2 : y > 13 ? 1 : 0
}

/** The picture as rows of same-coloured runs, which is how it's stored. */
const RUNS = Array.from({ length: 20 }, (_, y) => {
  const runs: number[][] = []
  for (let x = 0; x < 40; x++) {
    const last = runs[runs.length - 1]
    if (last?.[3] === shade(x, y)) last[2]++
    else runs.push([x, y, 1, shade(x, y)])
  }
  return runs
}).flat()

/** The image compressor: a picture being drawn a line at a time. */
export const drawing = (t: number) => {
  const done = (Math.floor(t / 2) + Math.round(RUNS.length * 0.8)) % (RUNS.length + 12)
  const [x, y, long] = RUNS[Math.min(done, RUNS.length - 1)]
  return (
    <>
      {RUNS.slice(0, done).map(([x, y, long, dark]) => <Box key={`${x} ${y}`} at={[x * 4, y * 4, long * 4, 4]} opacity={0.06 + dark * 0.16} />)}
      <Box at={[x * 4, y * 4, long * 4, 4]} accent />
    </>
  )
}
