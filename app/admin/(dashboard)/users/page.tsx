import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-loading";
import { requireSystemAdmin, publicUserFields } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";
import { adminUsers } from "@/lib/admin/db/schema";
import { desc } from "drizzle-orm";
import { AdminUsers } from "@/components/admin/admin-users";
async function AdminUsersPageContent() {
  const user = await requireSystemAdmin();
  const users = await db
    .select(publicUserFields)
    .from(adminUsers)
    .orderBy(desc(adminUsers.createdAt));
  return (
    <AdminUsers
      currentId={user.id}
      users={users.map((u) => ({
        ...u,
        created: u.createdAt.toISOString().slice(0, 10),
      }))}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageLoading label="正在加载管理员…" />}>
      <AdminUsersPageContent />
    </Suspense>
  );
}
