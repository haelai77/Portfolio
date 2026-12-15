import './PennyPinch.css'
import type { AccountStyle } from '@utils/pennypinch/accounts'

/** Which account something belongs to: its colour dot, bank and name ("Chase · Gold Mines"). */
const AccountTag = ({ account }: { account: AccountStyle | undefined }) =>
  account ? (
    <span className="account-tag">
      <i className="account-tag__dot" style={{ background: account.color }} />
      {account.bank} · {account.name}
    </span>
  ) : (
    <span className="account-tag">–</span>
  )

export default AccountTag
