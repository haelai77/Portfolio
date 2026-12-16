/** The chat's face: a smiling robot cut out of a speech bubble, in the colour of the text around it. Now
 *  and then it waves, glances about and blinks; its antenna sends out waves while it's `busy`. */
const AgentIcon = ({ size = 28, busy = false }: { size?: number; busy?: boolean }) => (
  <svg className={`agent ${busy ? 'agent--busy' : ''}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    {/* White is drawn, black is cut out. */}
    <mask id="agent-icon">
      <path fill="#fff" d="M32 3a27 27 0 1 1-8.6 52.6L10.5 61.2a1.6 1.6 0 0 1-2.1-2l3.6-11.1A27 27 0 0 1 32 3Z" />
      <path d="M12 41.4a20.5 20.5 0 0 1 40 0a23 23 0 0 1-40 0Z" />
      <g fill="none" stroke="#000" strokeWidth="3.5" strokeLinecap="round">
        <path d="M32 27V15" />
        <path className="agent__waves" d="M23.5 9.5a11 11 0 0 0 0 11M40.5 9.5a11 11 0 0 1 0 11" />
      </g>
      <circle cx="32" cy="15" r="4" />
      <g className="agent__hand">
        <path d="M47 37L51 25" stroke="#000" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="51.5" cy="22.5" r="4" />
      </g>
      <g className="agent__face">
        <g className="agent__eyes" fill="#fff">
          <circle cx="24" cy="36.5" r="3.2" />
          <circle cx="40" cy="36.5" r="3.2" />
        </g>
        <path d="M26 43.5q6 4.5 12 0" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      </g>
    </mask>
    <rect width="64" height="64" fill="currentColor" mask="url(#agent-icon)" />
  </svg>
)

export default AgentIcon
