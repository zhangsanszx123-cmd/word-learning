import assert from 'node:assert/strict';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect as baseExpect } from '@playwright/test';
import postgres from 'postgres';
import { databaseConfig } from '../db/connection.mjs';

// Every write below belongs to this run's unique temporary accounts/book.
// Cleanup never selects existing application records by broad patterns.
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3185';
const expect = baseExpect.configure({ timeout: 30000 });
const nonce = Date.now().toString();
const learnerEmail = `merge-learner-${nonce}@example.invalid`;
const systemEmail = `merge-system-${nonce}@example.invalid`;
const regularEmail = `merge-admin-${nonce}@example.invalid`;
const bookId = `merge-test-${nonce}`;
const title = `Merge Test ${nonce}`;
const password = `Test${randomBytes(18).toString('hex')}9`;
const config = databaseConfig();
const sql = postgres(config.connectionString, { ...config.options, max: 1, onnotice: () => {} });
const salt = randomBytes(16).toString('hex');
const adminHash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const studentContext = await browser.newContext({ viewport: { width: 375, height: 812 } });
const systemContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const normalContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const student = await studentContext.newPage();
const admin = await systemContext.newPage();
const normal = await normalContext.newPage();
const errors = [];
for (const page of [student, admin, normal]) {
  page.setDefaultTimeout(30000);
  page.on('pageerror', (error) => errors.push(error.message));
}
await mkdir('test-results', { recursive: true });
await writeFile(`test-results/run-${nonce}.json`, JSON.stringify({ learnerEmail, systemEmail, regularEmail, bookId }));

async function loginAdmin(page, email) {
  await page.goto(`${base}/admin/signin`);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(`${base}/admin/books`, { timeout: 30000 });
}

try {
  for (const [email, role] of [[systemEmail, 'system'], [regularEmail, 'admin']]) {
    await sql`INSERT INTO "admin-users" (id,name,email,password_hash,role,status)
      VALUES (${randomUUID()},'Merge verification',${email},${adminHash},${role},'active')`;
  }
  await student.goto(`${base}/register`);
  await student.locator('input[name="name"]').fill('Merge Learner');
  await student.locator('input[name="email"]').fill(learnerEmail);
  await student.locator('input[name="password"]').fill(password);
  await student.locator('input[name="confirmPassword"]').fill(password);
  await student.locator('form button[type="submit"]').click();
  await expect(student).toHaveURL(`${base}/`, { timeout: 30000 });
  await student.goto(`${base}/admin/books`);
  await expect(student).toHaveURL(`${base}/admin/signin`);
  console.log('PASS learner session cannot access admin pages');

  // Mobile admin logo is a Next Link: themes must switch during client navigation.
  await student.locator('a[href="/"]').click();
  await expect(student.locator('[data-app-area="study"]')).toBeVisible();
  assert.notEqual(await student.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()), '#5557d9');
  await loginAdmin(admin, systemEmail);
  assert.equal(await admin.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()), '#5557d9');
  const adminCookie = (await systemContext.cookies()).find((cookie) => cookie.name === 'lexi_admin_session');
  assert.ok(adminCookie?.httpOnly);
  assert.equal(adminCookie.path, '/admin');
  await admin.goto(`${base}/me`);
  await expect(admin.getByText('登录后保存学习进度', { exact: false })).toBeVisible();
  await admin.goto(`${base}/admin/users`);
  await expect(admin).toHaveURL(`${base}/admin/users`);
  await loginAdmin(normal, regularEmail);
  await normal.goto(`${base}/admin/users`);
  await expect(normal).toHaveURL(`${base}/admin/books`);
  console.log('PASS separate admin cookies, learner identity and system/admin roles');

  await admin.goto(`${base}/admin/books`);
  await admin.getByRole('button', { name: '新建单词书', exact: true }).click();
  await expect(admin.getByRole('dialog')).toBeVisible();
  await admin.keyboard.press('Escape');
  await expect(admin.getByRole('dialog')).toHaveCount(0);
  await expect(admin.getByRole('button', { name: '新建单词书', exact: true })).toBeFocused();
  await admin.getByRole('button', { name: '新建单词书', exact: true }).click();
  let dialog = admin.getByRole('dialog');
  await dialog.locator('[name="title"]').fill(title);
  await dialog.locator('[name="wordCount"]').fill('2');
  await dialog.locator('[name="coverUrl"]').fill(`${base}/favicon.ico`);
  await dialog.locator('[name="bookId"]').fill(bookId);
  await dialog.locator('[name="tags"]').fill('merge-test');
  await dialog.getByRole('button', { name: '保存单词书', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(admin.getByText(title, { exact: true })).toBeVisible();
  await admin.getByRole('button', { name: `向${title}导入单词`, exact: true }).click();
  dialog = admin.getByRole('dialog');
  const words = ['hello', 'world'].map((headWord, index) => ({
    wordRank: index + 1, headWord, bookId,
    content: { word: { wordId: `${bookId}_${index}`, wordHead: headWord, content: {
      trans: [{ pos: 'n.', tranCn: index ? '世界' : '你好' }],
      sentence: { sentences: [{ sContent: 'Hello world.', sCn: '你好，世界。' }] },
    } } },
  }));
  await dialog.locator('input[type="file"]').setInputFiles({ name: 'words.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(words)) });
  await dialog.getByRole('button', { name: '开始导入', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await student.goto(`${base}/`);
  await expect(student.getByText(title, { exact: true })).toBeVisible();
  await student.goto(`${base}/books/${bookId}/learn`);
  await expect(student.getByText('hello', { exact: true }).first()).toBeVisible();
  await student.getByRole('button', { name: '下一个单词', exact: true }).click();
  await expect(student.getByText('world', { exact: true }).first()).toBeVisible();
  await student.getByRole('button', { name: '完整释义', exact: true }).click();
  await expect(student.getByRole('dialog')).toBeVisible();
  await student.keyboard.press('Escape');
  await expect(student.getByRole('dialog')).toHaveCount(0);
  console.log('PASS admin book creation and JSON import are available immediately in learning');

  await student.screenshot({ path: 'test-results/unified-learning-mobile.png' });
  await admin.screenshot({ path: 'test-results/unified-admin-desktop.png' });
  for (const viewport of [{ width: 375, height: 812 }, { width: 812, height: 375 }]) {
    await student.setViewportSize(viewport);
    await student.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    assert.equal(await student.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  await student.goto(`${base}/`);
  await student.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
  assert.equal(await student.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.deepEqual(errors, []);
  console.log('PASS responsive layouts, theme navigation, reduced motion and browser runtime');
} finally {
  await browser.close();
  for (let attempt = 0; ; attempt++) {
    try {
      await sql.begin(async (tx) => {
        await tx`DELETE FROM words WHERE "bookId"=${bookId}`;
        await tx`DELETE FROM books WHERE "bookId"=${bookId}`;
        await tx`DELETE FROM auth_users WHERE email=${learnerEmail}`;
        await tx`DELETE FROM "admin-users" WHERE email IN (${systemEmail},${regularEmail})`;
      });
      break;
    } catch (error) {
      if (attempt === 2) {
        console.error(`Cleanup incomplete; exact temporary identifiers are in test-results/run-${nonce}.json`);
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  await sql.end({ timeout: 5 });
  console.log('Temporary verification data cleaned');
}
