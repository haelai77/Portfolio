/** Whether I'm logged in, in the corner of every page. It's the only place to log in or out, both of which Cloudflare does. */

import { loginUrl, logoutUrl } from '@utils/api'
import { forgetPlan } from '@utils/planStore'
import './LoginChip.css'

const LoginChip = ({ loggedIn }: { loggedIn: boolean | undefined }) =>
  loggedIn === undefined ? null : (
    <a
      className={`login-chip ${loggedIn ? 'login-chip--in' : ''}`}
      href={loggedIn ? logoutUrl() : loginUrl()}
      title={loggedIn ? 'Log out' : 'Log in'}
      // The page may have changed since this was drawn, and that's the one to come back to.
      onClick={(e) => {
        if (loggedIn) forgetPlan()
        e.currentTarget.href = loggedIn ? logoutUrl() : loginUrl()
      }}
      data-agent-off
    >
      {loggedIn ? 'Logged in' : 'Logged out'}
    </a>
  )

export default LoginChip
