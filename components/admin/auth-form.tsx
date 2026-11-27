"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { authenticate } from "@/app/admin/actions";
import { Logo } from "./dashboard-shell";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
export function AuthForm({ mode }: { mode: "signup" | "signin" }) {
  const signup = mode === "signup";
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [state, action, pending] = useActionState(
    authenticate.bind(null, mode),
    {},
  );
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="auth-art hidden flex-col justify-between p-14 lg:flex">
        <Logo />
        <div>
          <div className="book-scene">
            <div className="art-book art-book-back">
              Words
              <br />
              open
              <br />
              worlds.
            </div>
            <div className="art-book art-book-front">
              <BookOpen size={32} />
              <span>
                每一个词，
                <br />
                都是新的可能。
              </span>
              <small>词序 · Learn. Grow. Repeat.</small>
            </div>
          </div>
          <h2 className="mt-12 text-3xl font-semibold leading-relaxed">
            让知识有序，
            <br />
            让成长发生。
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-indigo-100">
            在这里，整理优质词汇内容，与团队一起，
            <br />
            为每一位学习者创造更好的学习体验。
          </p>
        </div>
        <span className="text-xs text-indigo-200">
          词序 Lexi · 内容管理工作台
        </span>
      </aside>
      <main className="flex flex-col px-6 py-8">
        <Link href="/" className="lg:hidden">
          <Logo />
        </Link>
        <div className="m-auto w-full max-w-[390px] py-10">
          <span className="mb-8 flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-primary">
            <ShieldCheck size={25} />
          </span>
          <h1 className="text-[30px] font-bold tracking-tight">
            {signup ? "创建首个系统管理员" : "欢迎回来"}
          </h1>
          <p className="mb-9 mt-3 text-sm text-slate-500">
            {signup
              ? "完成一次性初始化，创建系统管理员账号。"
              : "登录词序，继续管理你的知识内容。"}
          </p>
          <form action={action} className="space-y-5">
            {signup && (
              <div className="space-y-2">
                <Label htmlFor="name">姓名</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={state.name}
                  autoComplete="name"
                  required
                  maxLength={40}
                  placeholder="请输入你的姓名"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input
                id="email"
                name="email"
                defaultValue={state.email}
                type="email"
                autoComplete="email"
                required
                placeholder="name@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type={visible ? "text" : "password"}
                  required
                  minLength={signup ? 8 : undefined}
                  maxLength={128}
                  autoComplete={signup ? "new-password" : "current-password"}
                  placeholder={
                    signup ? "设置密码，至少 8 位" : "请输入你的密码"
                  }
                  className="pr-12"
                />
                <button
                  type="button"
                  aria-label={visible ? "隐藏密码" : "显示密码"}
                  onClick={() => setVisible(!visible)}
                  className="absolute right-0 top-0 flex size-11 items-center justify-center text-slate-400"
                >
                  {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            {signup && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">确认密码</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type={visible ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  placeholder="再次输入密码"
                />
              </div>
            )}
            {state.error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {state.error}
              </p>
            )}
            <Button type="submit" disabled={pending} className="h-11 w-full">
              {pending ? "正在处理…" : signup ? "创建账号" : "登录"}
              <ArrowRight size={16} />
            </Button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">
            {signup
              ? "初始化后，其他管理员由系统管理员在后台创建。"
              : "需要管理员账号？请联系系统管理员开通。"}
          </p>
          <div className="mt-12 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Layers size={14} />
            词序 · 每一点积累，都有意义
          </div>
        </div>
        <footer className="text-center text-xs text-slate-400">
          © {new Date().getFullYear()} 词序 Lexi
        </footer>
      </main>
    </div>
  );
}
