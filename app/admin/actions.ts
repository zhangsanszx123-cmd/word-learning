"use server";
import { MAX_IMPORT_BYTES, parseWordImport } from "@/lib/admin/word-import";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/lib/admin/db";
import { adminUsers, adminSessions, books, words } from "@/lib/admin/db/schema";
import {
  digest,
  hasAdmins,
  newSession,
  setSessionCookie,
  requireUser,
  ADMIN_SESSION_COOKIE,
  clearSessionCookie,
} from "@/lib/admin/auth";
import { hashPassword, verifyPassword } from "@/lib/admin/password";
export type Result = {
  error?: string;
  success?: string;
  email?: string;
  name?: string;
};
const value = (f: FormData, key: string) => String(f.get(key) || "").trim();
const validEmail = (email: string) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
// All account mutations use the same transaction-scoped lock, including bootstrap.
const ACCOUNT_LOCK = sql`select pg_advisory_xact_lock(72841001)`;
function databaseFailure(error: unknown): Result {
  const cause = error as { code?: string; cause?: { code?: string } };
  if ((cause.cause?.code || cause.code) === "23505")
    return { error: "该邮箱已被使用，请更换邮箱。" };
  console.error(
    "Admin database operation failed:",
    cause.cause?.code || cause.code || "unknown",
  );
  return { error: "操作失败，请稍后重试。" };
}
export async function authenticate(
  mode: "signin" | "signup",
  _: Result,
  form: FormData,
): Promise<Result> {
  if (mode !== "signin" && mode !== "signup") return { error: "无效操作。" };
  if (mode === "signup" && (await hasAdmins())) redirect("/admin/signin");
  if (mode === "signin" && !(await hasAdmins())) redirect("/admin/signup");
  const email = value(form, "email").toLowerCase();
  const name = value(form, "name");
  const password = String(form.get("password") || "");
  const failure = (error: string) => ({ error, email, name });
  if (!validEmail(email)) return failure("请输入有效的邮箱地址。");
  if (!password) return failure("请输入密码。");
  if (password.length > 128 || (mode === "signup" && password.length < 8))
    return failure("密码长度需为 8–128 位。");
  if (mode === "signup") {
    if (!name || name.length > 40) return failure("姓名需为 1–40 个字符。");
    if (password !== form.get("confirmPassword"))
      return failure("两次输入的密码不一致。");
  }
  let outcome;
  try {
    outcome = await db.transaction(async (tx) => {
      await tx.execute(ACCOUNT_LOCK);
      if (mode === "signup") {
        const [existing] = await tx
          .select({ id: adminUsers.id })
          .from(adminUsers)
          .limit(1);
        if (existing) return { closed: true };
        const [user] = await tx
          .insert(adminUsers)
          .values({
            name,
            email,
            passwordHash: await hashPassword(password),
            role: "system",
          })
          .returning({ id: adminUsers.id });
        const session = newSession(user.id);
        await tx.insert(adminSessions).values(session.row);
        return { session };
      }
      const [user] = await tx
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);
      if (!user) return { error: "该邮箱未开通管理员账号，请联系系统管理员。" };
      if (!(await verifyPassword(password, user.passwordHash)))
        return { error: "密码不正确，请重新输入。" };
      if (user.status !== "active")
        return { error: "该管理员账号已停用，请联系系统管理员。" };
      const session = newSession(user.id);
      await tx.insert(adminSessions).values(session.row);
      return { session };
    });
  } catch (error) {
    return { ...databaseFailure(error), email, name };
  }
  if (outcome.closed) redirect("/admin/signin");
  if (outcome.error) return failure(outcome.error);
  if (!outcome.session) return failure("登录失败，请重试。");
  await setSessionCookie(outcome.session.token, outcome.session.row.expiresAt);
  redirect("/admin/books");
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (token)
    await db
      .delete(adminSessions)
      .where(eq(adminSessions.tokenHash, digest(token)));
  await clearSessionCookie();
  redirect("/admin/signin");
}
export async function saveAdmin(_: Result, form: FormData): Promise<Result> {
  // Check session + current database role inside the same transaction as the write.
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return { error: "请先登录系统管理员账号。" };
  let outcome;
  try {
    outcome = await db.transaction(async (tx) => {
      await tx.execute(ACCOUNT_LOCK);
      const [actor] = await tx
        .select({ id: adminUsers.id, role: adminUsers.role })
        .from(adminSessions)
        .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
        .where(
          and(
            eq(adminSessions.tokenHash, digest(token)),
            gt(adminSessions.expiresAt, new Date()),
            eq(adminUsers.status, "active"),
          ),
        )
        .limit(1);
      if (!actor || actor.role !== "system")
        return { error: "无权管理管理员，仅系统管理员可执行此操作。" };
      const id = value(form, "id");
      const name = value(form, "name");
      const email = value(form, "email").toLowerCase();
      const role = value(form, "role");
      const status = value(form, "status");
      const password = String(form.get("password") || "");
      if (!name || name.length > 40) return { error: "姓名需为 1–40 个字符。" };
      if (!validEmail(email)) return { error: "请输入有效的邮箱地址。" };
      if (role !== "admin" && role !== "system")
        return { error: "请选择有效的管理员角色。" };
      if (status !== "active" && status !== "disabled")
        return { error: "请选择有效的账号状态。" };
      if ((!id || password) && (password.length < 8 || password.length > 128))
        return { error: "密码长度需为 8–128 位。" };
      if (
        id &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          id,
        )
      )
        return { error: "无效的管理员编号。" };
      const [existing] = id
        ? await tx
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.id, id))
            .limit(1)
        : [];
      if (id && !existing) return { error: "管理员不存在，请刷新列表。" };
      if (
        existing &&
        id === actor.id &&
        (role !== existing.role || status !== existing.status)
      )
        return { error: "不能修改自己的角色或状态，请由其他系统管理员操作。" };
      if (
        existing?.role === "system" &&
        existing.status === "active" &&
        (role !== "system" || status !== "active")
      ) {
        const systems = await tx
          .select({ id: adminUsers.id })
          .from(adminUsers)
          .where(
            and(eq(adminUsers.role, "system"), eq(adminUsers.status, "active")),
          )
          .limit(2);
        if (systems.length < 2)
          return { error: "至少需要保留一位正常状态的系统管理员。" };
      }
      const passwordHash = password ? await hashPassword(password) : undefined;
      if (existing) {
        await tx
          .update(adminUsers)
          .set({
            name,
            email,
            role,
            status,
            updatedAt: new Date(),
            ...(passwordHash ? { passwordHash } : {}),
          })
          .where(eq(adminUsers.id, id));
        // Password resets and account suspension revoke all existing sessions.
        if (passwordHash || status === "disabled")
          await tx.delete(adminSessions).where(eq(adminSessions.userId, id));
      } else {
        await tx
          .insert(adminUsers)
          .values({ name, email, role, status, passwordHash: passwordHash! });
      }
      return {
        success: existing ? "管理员已更新" : "管理员已创建",
        signOut: id === actor.id && !!passwordHash,
      };
    });
  } catch (error) {
    return databaseFailure(error);
  }
  if (outcome.error) return { error: outcome.error };
  revalidatePath("/", "layout");
  if (outcome.signOut) {
    await clearSessionCookie();
    redirect("/admin/signin");
  }
  return { success: outcome.success };
}
const BOOK_LOCK = sql`select pg_advisory_xact_lock(72841002)`;
export async function saveBook(_: Result, form: FormData): Promise<Result> {
  await requireUser();
  const id = value(form, "id");
  const title = value(form, "title");
  const countText = value(form, "wordCount");
  const wordCount = Number(countText);
  const coverUrl = value(form, "coverUrl");
  const bookId = value(form, "bookId");
  const tags = [
    ...new Set(
      value(form, "tags")
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ];
  if (!title || title.length > 120) return { error: "标题需为 1–120 个字符。" };
  if (
    !/^\d+$/.test(countText) ||
    !Number.isInteger(wordCount) ||
    wordCount > 2147483647
  )
    return { error: "请输入有效的非负整数单词数量。" };
  if (!bookId || bookId.length > 128)
    return { error: "bookId 需为 1–128 个字符。" };
  if (
    id &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    return { error: "无效的单词书编号。" };
  try {
    const url = new URL(coverUrl);
    if (!["http:", "https:"].includes(url.protocol) || coverUrl.length > 2048)
      throw new Error();
  } catch {
    return { error: "请输入有效的 HTTP 或 HTTPS 封面 URL。" };
  }
  if (tags.length > 30 || tags.some((t) => t.length > 40))
    return { error: "最多填写 30 个标签，每个标签不超过 40 个字符。" };
  let outcome;
  try {
    outcome = await db.transaction(async (tx) => {
      await tx.execute(BOOK_LOCK);
      const [existing] = id
        ? await tx.select().from(books).where(eq(books.id, id)).limit(1)
        : [];
      if (id && !existing) return { error: "单词书不存在，请刷新列表。" };
      const [duplicate] = await tx
        .select({ id: books.id })
        .from(books)
        .where(eq(books.bookId, bookId))
        .limit(1);
      if (duplicate && duplicate.id !== id)
        return { error: "该 bookId 已存在，请使用其他编号。" };
      if (existing && existing.bookId !== bookId) {
        const [targetWord] = await tx
          .select({ id: words.id })
          .from(words)
          .where(eq(words.bookId, bookId))
          .limit(1);
        if (targetWord)
          return {
            error:
              "新的 bookId 已有关联单词，请新建对应词书，避免合并不同词书的单词。",
          };
        await tx
          .update(words)
          .set({ bookId })
          .where(eq(words.bookId, existing.bookId));
      }
      const data = { title, wordCount, coverUrl, bookId, tags };
      if (existing)
        await tx
          .update(books)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(books.id, id));
      else await tx.insert(books).values(data);
      return { success: "单词书已保存" };
    });
  } catch (error) {
    const cause = error as { code?: string; cause?: { code?: string } };
    if ((cause.cause?.code || cause.code) === "23505")
      return { error: "该 bookId 已存在，请使用其他编号。" };
    return { error: "保存失败，请稍后重试。" };
  }
  if (outcome.success) revalidateBookPages();
  return outcome;
}
export async function deleteBook(id: string): Promise<Result> {
  await requireUser();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    return { error: "无效的单词书编号。" };
  try {
    const outcome = await db.transaction(async (tx) => {
      await tx.execute(BOOK_LOCK);
      const [book] = await tx
        .select()
        .from(books)
        .where(eq(books.id, id))
        .limit(1);
      if (!book) return { error: "单词书不存在，请刷新列表。" };
      const deletedWords = await tx
        .delete(words)
        .where(eq(words.bookId, book.bookId))
        .returning({ id: words.id });
      await tx.delete(books).where(eq(books.id, id));
      return {
        success: `单词书已删除，同时删除了 ${deletedWords.length} 条关联单词`,
      };
    });
    if (outcome.success) revalidateBookPages();
    return outcome;
  } catch {
    return { error: "删除失败，请稍后重试。" };
  }
}

export async function importBookWords(_: Result, form: FormData): Promise<Result> {
  await requireUser();
  const id = value(form, "id");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return { error: "无效的词书编号。" };
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "请选择单词文件。" };
  if (!/\.(json|jsonl|ndjson)$/i.test(file.name)) return { error: "请选择 .json、.jsonl 或 .ndjson 文件。" };
  if (file.size > MAX_IMPORT_BYTES) return { error: "文件不能超过 30 MB。" };
  let source: string;
  try { source = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()); }
  catch { return { error: "文件无法读取，请使用 UTF-8 编码。" }; }
  try {
    const result = await db.transaction(async (tx) => {
      // Serialize with book edits and deletes to prevent races with bookId changes.
      await tx.execute(BOOK_LOCK);
      const [book] = await tx.select().from(books).where(eq(books.id, id)).limit(1);
      if (!book) return { error: "词书不存在，请刷新页面。" };
      let rows;
      try { rows = parseWordImport(source, book.bookId); }
      catch (error) { return { error: (error as Error).message }; }
      const existing = await tx.select({ id: words.id, rank: words.wordRank }).from(words).where(eq(words.bookId, book.bookId));
      const byRank = new Map<number, bigint>();
      for (const word of existing) {
        if (word.rank === null) continue;
        if (byRank.has(word.rank)) return { error: "当前词书存在重复 wordRank，请先整理重复数据再导入。" };
        byRank.set(word.rank, word.id);
      }
      let added = 0, updated = 0;
      const additions = [];
      const updates = [];
      for (const row of rows) {
        const wordId = byRank.get(row.wordRank);
        if (wordId !== undefined) {
          updates.push({ id: wordId.toString(), headWord: row.headWord, content: row.content });
          updated++;
        } else { additions.push(row); added++; }
      }
      for (let i = 0; i < additions.length; i += 100) await tx.insert(words).values(additions.slice(i, i + 100));
      for (let i = 0; i < updates.length; i += 100) {
        const batch = JSON.stringify(updates.slice(i, i + 100));
        await tx.execute(sql`update public.words as w
          set "headWord" = incoming."headWord", content = incoming.content
          from jsonb_to_recordset(${batch}::jsonb) as incoming(id bigint, "headWord" text, content json)
          where w.id = incoming.id and w."bookId" = ${book.bookId}`);
      }
      const total = existing.length + added;
      await tx.update(books).set({ wordCount: total, updatedAt: new Date() }).where(eq(books.id, id));
      return { success: `导入完成：新增 ${added} 条，更新 ${updated} 条，当前共 ${total} 条单词。` };
    });
    if (result.success) revalidateBookPages();
    return result;
  } catch { return { error: "导入失败，本次更改已回滚，请稍后重试。" }; }
}

function revalidateBookPages() {
  revalidatePath('/admin/books');
  revalidatePath('/');
  revalidatePath('/dashboard');
  revalidatePath('/books/[bookId]/learn', 'page');
  revalidatePath('/words/[wordId]', 'page');
}
