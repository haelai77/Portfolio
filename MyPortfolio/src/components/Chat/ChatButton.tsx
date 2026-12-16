/** The button that opens the chat. Apart from the chat so a visitor only downloads that on opening it. */

import AgentIcon from './AgentIcon'
import './Chat.css'

type Props = { label: string; busy: boolean; refocus: boolean; onOpen: () => void }

/** `busy`: an answer is still being written. `refocus`: the chat was just closed, so take the keyboard
 *  focus back. */
const ChatButton = ({ label, busy, refocus, onOpen }: Props) => (
  <button type="button" className="btn btn--primary chat-button" data-agent-off autoFocus={refocus} onClick={onOpen}>
    <AgentIcon size={32} busy={busy} />
    <span className="chat-button__label">{label}</span>
  </button>
)

export default ChatButton
