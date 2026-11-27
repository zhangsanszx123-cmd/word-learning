'use server'

import { redirect } from 'next/navigation'
import { createSession, createUser, deleteSession, findUserByEmail, verifyPassword } from '@/lib/auth'
import { safeRedirectPath } from '@/lib/safe-redirect'

export type AuthActionState = { error?: string; fields?: Record<string, string> }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function loginAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const redirectTo = safeRedirectPath(String(formData.get('redirectTo') ?? ''), '/')
  const fields = { email }
  if (!emailPattern.test(email) || !password) return { error: '请填写有效的邮箱和密码。', fields }

  try {
    const user = await findUserByEmail(email)
    if (!user) return { error: '该用户尚未注册，请先注册账号。', fields }

    const valid = await verifyPassword(password, user.password_hash)
    if (!valid) return { error: '密码不正确，请重新输入。', fields }
    await createSession(user.id)
  } catch (error) {
    console.error('登录失败', error)
    return { error: '暂时无法登录，请稍后重试。', fields }
  }
  redirect(redirectTo)
}

export async function registerAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')
  const redirectTo = safeRedirectPath(String(formData.get('redirectTo') ?? ''), '/')
  const fields = { name, email }

  if (name.length < 2 || name.length > 40) return { error: '昵称需要包含 2–40 个字符。', fields }
  if (!emailPattern.test(email)) return { error: '请输入有效的邮箱地址。', fields }
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { error: '密码至少 8 位，并同时包含字母和数字。', fields }
  }
  if (password !== confirmPassword) return { error: '两次输入的密码不一致。', fields }

  try {
    if (await findUserByEmail(email)) return { error: '这个邮箱已经注册，可以直接登录。', fields }
    const user = await createUser({ name, email, password })
    await createSession(user.id)
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('auth_users_email_key') || message.includes('duplicate key')) {
      return { error: '这个邮箱已经注册，可以直接登录。', fields }
    }
    console.error('注册失败', error)
    return { error: '暂时无法创建账号，请稍后重试。', fields }
  }
  redirect(redirectTo)
}

export async function logoutAction() {
  await deleteSession()
  redirect('/me')
}
