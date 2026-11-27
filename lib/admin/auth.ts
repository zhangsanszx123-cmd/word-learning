import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "./db";
import { adminSessions, adminUsers } from "./db/schema";
import { sessionCookieSecure } from '@/lib/session-cookie';
export const ADMIN_SESSION_COOKIE = 'lexi_admin_session';
export const SESSION_SECONDS = 7 * 24 * 60 * 60;
export const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export const publicUserFields = {
  id: adminUsers.id,
  name: adminUsers.name,
  email: adminUsers.email,
  role: adminUsers.role,
  status: adminUsers.status,
  createdAt: adminUsers.createdAt,
};
export async function hasAdmins() {
  await connection();
  const [user] = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .limit(1);
  return !!user;
}
export async function currentUser() {
  // Cookie values can be available during prefetching. Always validate the
  // session and its expiry against the time of the actual request.
  await connection();
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  const [user] = await db
    .select(publicUserFields)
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
  return user || null;
}
export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect((await hasAdmins()) ? "/admin/signin" : "/admin/signup");
  return user;
}
export async function requireSystemAdmin() {
  const user = await requireUser();
  if (user.role !== "system") redirect("/admin/books");
  return user;
}
export function newSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000);
  return { token, row: { userId, tokenHash: digest(token), expiresAt } };
}
export async function setSessionCookie(token: string, expires: Date) {
  (await cookies()).set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: sessionCookieSecure(),
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_SECONDS,
    expires,
  });
}
export async function clearSessionCookie() {
  (await cookies()).set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: sessionCookieSecure(),
    sameSite: 'lax',
    path: '/admin',
    expires: new Date(0),
    maxAge: 0,
  });
}
