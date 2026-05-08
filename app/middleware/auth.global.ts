const PUBLIC = ['/', '/login']

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  if (PUBLIC.includes(to.path)) return

  const { user, initialized, fetchUser } = useAuth()
  if (!initialized.value) await fetchUser()
  if (!user.value) return navigateTo('/login')
})
