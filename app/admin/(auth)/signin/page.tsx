import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-loading";
import { currentUser, hasAdmins } from "@/lib/admin/auth";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/auth-form";
async function PageContent() {
  if (await currentUser()) redirect("/admin/books");
  if (!(await hasAdmins())) redirect("/admin/signup");
  return <AuthForm mode="signin" />;
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="正在加载登录页面…" />}>
      <PageContent />
    </Suspense>
  );
}
