import { SignJWT } from 'jose'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { username, password } = body ?? {}

  const env = (event.context.cloudflare?.env as unknown as Record<string, string>) ?? {}
  const validUsername = env.ADMIN_USERNAME ?? 'admin'
  const validPassword = env.ADMIN_PASSWORD ?? 'admin'
  const jwtSecret = env.JWT_SECRET ?? 'loyalty-dev-secret-change-in-production'

  if (!username || !password || username !== validUsername || password !== validPassword) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const secret = new TextEncoder().encode(jwtSecret)
  const token = await new SignJWT({ sub: username, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)

  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return { ok: true }
})
