/** The icon for one part of the architecture: its logo, or a drawn one. It works in a page and inside another SVG. */

import { logo } from '@utils/logos'

/** Icons for the parts with no logo, on a 24 x 24 grid. */
const DRAWN: Record<string, string> = {
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 4-7 8-7s8 2 8 7',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  lock: 'M6 11h12v9H6zM9 11V7a3 3 0 0 1 6 0v4',
  unlocked: 'M6 11h12v9H6zM9 11V7a3 3 0 0 1 5.8-1',
  shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
  bank: 'M3 10l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18',
  chart: 'M4 4v16h16M7 15l4-5 3 3 5-7',
  spark: 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z',
  picture: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.500 9.500h.010',
  queue: 'M4 6h16M4 12h16M4 18h10',
  gauge: 'M4 17a8.500 8.500 0 1 1 16 0M12 15l4-5',
  chip: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
}

const PartIcon = ({ icon, ...place }: { icon: string; x?: number; y?: number }) => {
  const src = logo(icon)
  return (
    <svg className="part-icon" viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" {...place}>
      {src ? <image href={src} width="24" height="24" /> : <path d={DRAWN[icon]} />}
    </svg>
  )
}

export default PartIcon
