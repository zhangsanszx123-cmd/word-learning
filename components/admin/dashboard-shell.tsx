"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Users,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Library,
  ShieldCheck,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { Button } from "@/components/admin/ui/button";
export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
        <BookOpen size={23} />
      </span>
      <span className="text-xl font-bold tracking-tight">
        词序 <span className="ml-1 font-normal text-slate-400">Lexi</span>
      </span>
    </span>
  );
}
export function DashboardShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: "system" | "admin" };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#f7f8fb]">
      {open && (
        <button
          aria-label="关闭导航"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="flex items-center justify-between px-6 py-8">
          <Link href="/admin/books" aria-label="词序首页">
            <Logo />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="关闭导航"
            onClick={() => setOpen(false)}
          >
            <X />
          </Button>
        </div>
        <div className="mx-5 mb-8 flex items-center gap-3 rounded-lg border border-slate-200 p-3">
          <span className="flex size-9 items-center justify-center rounded-md bg-indigo-50 text-primary">
            <Library size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold">词序管理工作台</p>
            <p className="mt-1 text-xs text-slate-500">内容与团队管理</p>
          </div>
          <span className="ml-auto size-2 rounded-full bg-emerald-500" />
        </div>
        <p className="mb-3 px-7 text-xs text-slate-500">工作空间</p>
        <nav className="space-y-2 px-4">
          {[
            { href: "/admin/books", text: "单词书管理", icon: BookOpen },
            { href: "/admin/users", text: "管理员管理", icon: Users },
          ]
            .filter(
              (item) => item.href !== "/admin/users" || user.role === "system",
            )
            .map(({ href, text, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={pathname === href ? "page" : undefined}
                className={`nav-item ${pathname === href ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{text}</span>
                {pathname === href && (
                  <ChevronRight size={15} className="ml-auto" />
                )}
              </Link>
            ))}
        </nav>
        <div className="mt-auto px-5 pb-5">
          <div className="mb-5 rounded-xl bg-[#f7f8fc] p-4">
            <ShieldCheck size={22} className="mb-3 text-primary" />
            <p className="text-sm font-medium">让每一份知识井然有序</p>
            <p className="mt-2 text-xs leading-6 text-slate-500">
              从一本单词书开始，陪伴每一次进步。
            </p>
          </div>
          <div className="flex items-center gap-3 border-t pt-5">
            <span className="avatar">{user.name.slice(0, 1)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p
                className="mt-1 truncate text-xs text-slate-500"
                title={user.email}
              >
                {user.email}
              </p>
            </div>
            <form action={logout}>
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                aria-label="退出登录"
                title="退出登录"
              >
                <LogOut size={17} />
              </Button>
            </form>
          </div>
        </div>
      </aside>
      <div className="lg:ml-[252px]">
        <header className="flex h-[76px] items-center justify-between border-b bg-white px-5 md:px-10">
          <div className="flex items-center gap-3 text-sm">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="打开导航"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </Button>
            <span className="text-slate-400">工作空间</span>
            <ChevronRight size={14} className="text-slate-300" />
            <span>{pathname === "/admin/books" ? "单词书管理" : "管理员管理"}</span>
          </div>
          <span className="flex items-center gap-2 text-xs text-slate-500">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            管理控制台
          </span>
        </header>
        <main className="mx-auto max-w-[1500px] px-5 py-9 md:px-10">
          {children}
        </main>
        <footer className="mx-5 flex flex-wrap justify-between gap-2 border-t py-6 text-xs text-slate-400 md:mx-10">
          <span>© {new Date().getFullYear()} 词序 Lexi</span>
          <span>积累每一个词，连接更大的世界。</span>
        </footer>
      </div>
    </div>
  );
}
