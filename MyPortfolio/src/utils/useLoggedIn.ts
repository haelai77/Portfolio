/** Whether this browser is logged in: undefined until the API has answered. It only decides what to show; the API checks for
 *  itself every time. */

import { useEffect, useState } from 'react'
import { leaveMeOut } from './analytics'
import { call } from './api'

export function useLoggedIn() {
  const [loggedIn, setLoggedIn] = useState<boolean>()
  useEffect(() => {
    call('/api/session').then(
      () => {
        leaveMeOut()
        setLoggedIn(true)
      },
      () => setLoggedIn(false),
    )
  }, [])
  return loggedIn
}
