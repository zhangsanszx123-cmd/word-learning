import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-loading";
import { hasAdmins } from "@/lib/admin/auth";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/auth-form";
async function PageContent() {
  await connection();
  if (await hasAdmins()) redirect("/admin/signin");
  return <AuthForm mode="signup" />;
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="正在检查初始化状态…" />}>
      <PageContent />
    </Suspense>
  );
}
