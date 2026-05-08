interface AuthUser {
  username: string
  role: string
}

export const useAuth = () => {
  const user = useState<AuthUser | null>('auth:user', () => null)
  const initialized = useState<boolean>('auth:init', () => false)

  async function fetchUser() {
    try {
      const data = await $fetch<AuthUser>('/api/auth/me')
      user.value = data
    } catch {
      user.value = null
    } finally {
      initialized.value = true
    }
  }

  async function login(username: string, password: string) {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    })
    await fetchUser()
  }

  async function logout() {
    try { await $fetch('/api/auth/logout', { method: 'POST' }) } catch {}
    user.value = null
    initialized.value = false
    await navigateTo('/login')
  }

  return { user, initialized, fetchUser, login, logout }
}
