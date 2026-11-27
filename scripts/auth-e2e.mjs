import postgres from 'postgres'
import { databaseConfig } from '../db/connection.mjs'

const baseUrl = process.env.AUTH_TEST_BASE_URL ?? 'http://localhost:3000'
const email = `codex.auth.test.${Date.now()}@example.invalid`
const config = databaseConfig()
const sql = postgres(config.connectionString, config.options)

function decodeHtml(value) {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
}

function actionForm(html) {
  const form = new FormData()
  const pattern = /<input type="hidden" name="(\$ACTION[^"]+)"(?: value="([^"]*)")?\s*\/>/g
  for (const match of html.matchAll(pattern)) form.append(match[1], decodeHtml(match[2] ?? ''))
  return form
}

function sessionCookie(response) {
  return response.headers.get('set-cookie')?.split(';', 1)[0] ?? ''
}

try {
  const loginPage = await fetch(`${baseUrl}/login`).then((response) => response.text())
  const missingUserForm = actionForm(loginPage)
  missingUserForm.append('email', email)
  missingUserForm.append('password', 'Testpass123')
  const missingUser = await fetch(`${baseUrl}/login`, {
    method: 'POST', body: missingUserForm, redirect: 'manual',
  })
  const missingUserHtml = await missingUser.text()
  console.log(`missing_user=${missingUser.status} message_visible=${missingUserHtml.includes('该用户尚未注册')}`)
  if (!missingUserHtml.includes('该用户尚未注册')) throw new Error('未注册用户提示不正确')

  const registerPage = await fetch(`${baseUrl}/register`).then((response) => response.text())
  const registerForm = actionForm(registerPage)
  registerForm.append('name', 'Codex Auth Test')
  registerForm.append('email', email)
  registerForm.append('password', 'Testpass123')
  registerForm.append('confirmPassword', 'Testpass123')

  const register = await fetch(`${baseUrl}/register`, {
    method: 'POST', body: registerForm, redirect: 'manual',
  })
  const cookie = sessionCookie(register)
  console.log(`register=${register.status} location=${register.headers.get('location')}`)
  if (!cookie) throw new Error('注册后未收到会话 Cookie')
  if (register.headers.get('location') !== '/') throw new Error('注册后的默认跳转地址不正确')

  const me = await fetch(`${baseUrl}/me`, { headers: { cookie } })
  const meHtml = await me.text()
  console.log(`authenticated_me=${me.status} user_visible=${meHtml.includes('Codex Auth Test')}`)
  if (!meHtml.includes('Codex Auth Test')) throw new Error('我的页面未显示当前登录用户')

  const authenticatedHomeHtml = await fetch(`${baseUrl}/`, { headers: { cookie } }).then((response) => response.text())
  console.log(`recent_learning=${authenticatedHomeHtml.includes('最近学习')}`)
  if (!authenticatedHomeHtml.includes('最近学习')) throw new Error('登录后首页未显示最近学习')

  const learningHtml = await fetch(`${baseUrl}/books/PEPGaoZhong_9/learn`, { headers: { cookie } }).then((response) => response.text())
  const detailPath = decodeHtml(learningHtml.match(/href="(\/words\/\d+\?index=\d+)"/)?.[1] ?? '')
  const pronunciationControls = learningHtml.includes('英音') && learningHtml.includes('美音')
  console.log(`learning_page=${learningHtml.includes('点击单词查看完整释义')} detail_path=${Boolean(detailPath)} pronunciation=${pronunciationControls}`)
  if (!learningHtml.includes('点击单词查看完整释义') || !detailPath) throw new Error('学习页未读取真实单词数据')
  if (!pronunciationControls) throw new Error('学习页未显示英音和美音控件')

  const nextLearningHtml = await fetch(`${baseUrl}/books/PEPGaoZhong_9/learn?index=1`, { headers: { cookie } }).then((response) => response.text())
  const nextDetailPath = decodeHtml(nextLearningHtml.match(/href="(\/words\/\d+\?index=1)"/)?.[1] ?? '')
  console.log(`next_word=${Boolean(nextDetailPath && nextDetailPath !== detailPath)}`)
  if (!nextDetailPath || nextDetailPath === detailPath) throw new Error('下一个单词未按 bookId 和稳定顺序读取')

  const detailHtml = await fetch(`${baseUrl}${detailPath}`, { headers: { cookie } }).then((response) => response.text())
  const detailPronunciation = detailHtml.includes('英音') && detailHtml.includes('美音')
  console.log(`word_detail=${detailHtml.includes('单词详情')} pronunciation=${detailPronunciation}`)
  if (!detailHtml.includes('单词详情')) throw new Error('单词详情页未读取真实单词数据')
  if (!detailPronunciation) throw new Error('单词详情页未显示英音和美音控件')

  const logoutForm = actionForm(meHtml)
  const logout = await fetch(`${baseUrl}/me`, {
    method: 'POST', body: logoutForm, headers: { cookie }, redirect: 'manual',
  })
  console.log(`logout=${logout.status} location=${logout.headers.get('location')}`)

  const afterLogout = await fetch(`${baseUrl}/me`, { headers: { cookie } })
  const afterLogoutHtml = await afterLogout.text()
  console.log(`after_logout=${afterLogout.status} signed_out_visible=${afterLogoutHtml.includes('登录后保存学习进度')}`)
  if (!afterLogoutHtml.includes('登录后保存学习进度')) throw new Error('退出后仍显示登录状态')
} finally {
  await sql`DELETE FROM auth_users WHERE email = ${email}`
  await sql.end()
  console.log('cleanup=done')
}
