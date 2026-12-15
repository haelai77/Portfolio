/** A small bar, bottom right, saying a bank has refused more syncs for now, with the rule behind it.
 *  It closes itself when the line along its bottom edge has shrunk away. */

// Jumps to Article 36(5)(b); browsers that support :~: also highlight the sentence.
const RULE_URL =
  'https://www.legislation.gov.uk/eur/2018/389/article/36#section-Article-36-5-b:~:text=no%20more%20than%20four%20times%20in%20a%2024%2Dhour%20period'

type Props = { banks: string[]; onDismiss: () => void }

const SyncLimitSnackbar = ({ banks, onDismiss }: Props) => (
  <div className="snackbar" role="status">
    <span>{banks.join(' and ')} sync limit reached</span>
    <a href={RULE_URL} target="_blank" rel="noreferrer">
      Read more
    </a>
    <button type="button" className="snackbar__close" aria-label="Dismiss" onClick={onDismiss}>
      ×
    </button>
    <span className="snackbar__timer" aria-hidden="true" onAnimationEnd={onDismiss} />
  </div>
)

export default SyncLimitSnackbar
