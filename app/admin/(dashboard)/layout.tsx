import { Suspense } from "react";
import { requireUser } from "@/lib/admin/auth";
import { DashboardShell } from "@/components/admin/dashboard-shell";
import { PageLoading } from "@/components/admin/page-loading";

async function AuthenticatedDashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PageLoading label="正在加载工作空间…" />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
