import axios from 'axios'
import { useEffect, useState } from 'react'

export function getDisplayInitial(user, fallback = 'U') {
  const source = user?.email || user?.name || fallback
  const trimmed = String(source || '').trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : fallback
}

export function getDisplayName(user, fallback = 'Account') {
  const source = user?.name || user?.email || fallback
  const trimmed = String(source || '').trim()
  return trimmed || fallback
}

export async function performLogout(navigate) {
  try {
    await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/auth/logout`,
      {},
      { withCredentials: true }
    )
  } catch (err) {
    console.error('Logout error:', err)
  } finally {
    navigate('/login')
  }
}

export function useCurrentUser(fallbackName = 'Account', fallbackInitial = 'U') {
  const [user, setUser] = useState(null)

  useEffect(() => {
    let active = true
    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/auth/me`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!active) return
        if (res.data?.user) {
          setUser(res.data.user)
        }
      })
      .catch(() => {
        // Unauthenticated pages handle 401 redirect via their primary data calls
      })

    return () => {
      active = false
    }
  }, [])

  return {
    user,
    displayName: getDisplayName(user, fallbackName),
    firstInitial: getDisplayInitial(user, fallbackInitial),
  }
}
