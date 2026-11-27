import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-loading";
import { currentUser, hasAdmins } from "@/lib/admin/auth";
import { redirect } from "next/navigation";
async function HomeContent() {
  if (await currentUser()) redirect("/admin/books");
  return redirect((await hasAdmins()) ? "/admin/signin" : "/admin/signup");
}

export default function Home() {
  return (
    <Suspense fallback={<PageLoading label="正在检查登录状态…" />}>
      <HomeContent />
    </Suspense>
  );
}
