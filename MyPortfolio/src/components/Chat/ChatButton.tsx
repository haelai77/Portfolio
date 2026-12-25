/** The button that opens the chat. Apart from the chat so a visitor only downloads that on opening it. */

import AgentIcon from './AgentIcon'
import './Chat.css'

type Props = { label: string; busy: boolean; refocus: boolean; onReach: () => void; onOpen: () => void }

/** `busy`: an answer is still being written. `refocus`: the chat was just closed, so take the keyboard
 *  focus back. `onReach`: the pointer is on it, so the chat can start loading before the press. */
const ChatButton = ({ label, busy, refocus, onReach, onOpen }: Props) => (
  <button type="button" className="btn btn--primary chat-button" data-agent-off autoFocus={refocus} onPointerEnter={onReach} onClick={onOpen}>
    <AgentIcon size={32} busy={busy} />
    <span className="chat-button__label">{label}</span>
  </button>
)

export default ChatButton
