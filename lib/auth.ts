import 'server-only'
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto'
import { promisify } from 'util'
import { cookies } from 'next/headers'
import { client } from '@/lib/db'
import { sessionCookieSecure } from '@/lib/session-cookie'


const scrypt = promisify(scryptCallback)
const SESSION_COOKIE = 'wordflow_session'
const SESSION_DAYS = 30

type AuthUserRow = { id: number; name: string; email: string; password_hash: string }
export type CurrentUser = Pick<AuthUserRow, 'id' | 'name' | 'email'>


function getClient() { return client }

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer
  return `scrypt:${salt.toString('hex')}:${derivedKey.toString('hex')}`
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, saltHex, hashHex] = storedHash.split(':')
  if (algorithm !== 'scrypt' || !saltHex || !hashHex) return false
  try {
    const expected = Buffer.from(hashHex, 'hex')
    const actual = (await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length)) as Buffer
    return expected.length === actual.length && timingSafeEqual(expected, actual)
  } catch {
    return false
  }
}

export async function findUserByEmail(email: string) {
  const rows = await getClient()<AuthUserRow[]>`
    SELECT id, name, email, password_hash FROM auth_users
    WHERE email = ${email.toLowerCase()} LIMIT 1
  `
  return rows[0] ?? null
}

export async function createUser(input: { name: string; email: string; password: string }) {
  const passwordHash = await hashPassword(input.password)
  const rows = await getClient()<AuthUserRow[]>`
    INSERT INTO auth_users (name, email, password_hash)
    VALUES (${input.name}, ${input.email.toLowerCase()}, ${passwordHash})
    RETURNING id, name, email, password_hash
  `
  return rows[0]
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await getClient()`INSERT INTO auth_sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${userId}, ${expiresAt.toISOString()})`
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: sessionCookieSecure(), path: '/', expires: expiresAt,
  })
}

export async function deleteSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (token) {
      await getClient()`DELETE FROM auth_sessions WHERE token_hash = ${hashToken(token)}`
  }
  cookieStore.delete(SESSION_COOKIE)
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
      const rows = await getClient()<CurrentUser[]>`
      SELECT users.id, users.name, users.email
      FROM auth_sessions sessions
      INNER JOIN auth_users users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ${hashToken(token)} AND sessions.expires_at > NOW()
      LIMIT 1
    `
    return rows[0] ?? null
  } catch (error) {
    console.error('读取登录状态失败', error)
    return null
  }
}
