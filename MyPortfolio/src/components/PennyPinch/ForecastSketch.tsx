/** A small sketch of what PennyPinch draws: a balance so far, then where it's heading. The shape is made up. */

const PAST = 'M0 46 L14 52 L26 60 L38 66 L40 28 L58 34 L74 44 L90 52 L108 60 L120 64'
const AHEAD = 'M120 64 L124 24 L142 32 L160 40 L178 46 L196 54 L202 18 L220 24 L240 30'
const RANGE = 'M120 64 L124 18 L160 28 L196 38 L202 4 L240 10 L240 50 L202 34 L196 70 L160 52 L124 30 Z'

const ForecastSketch = () => (
  <svg className="forecast-sketch" viewBox="0 0 240 80" fill="none" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d={RANGE} fill="var(--accent)" opacity="0.14" />
    <path d="M120 0 V80" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 4" />
    <path d={PAST} stroke="var(--text-muted)" />
    <path d={AHEAD} stroke="var(--accent)" />
    <circle cx="120" cy="64" r="3.5" fill="var(--text)" />
  </svg>
)

export default ForecastSketch
