import { jwtVerify } from 'jose'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token')
  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const env = (event.context.cloudflare?.env as unknown as Record<string, string>) ?? {}
  const jwtSecret = env.JWT_SECRET ?? 'loyalty-dev-secret-change-in-production'
  const secret = new TextEncoder().encode(jwtSecret)

  try {
    const { payload } = await jwtVerify(token, secret)
    return { username: payload.sub as string, role: payload.role as string }
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Invalid token' })
  }
})
