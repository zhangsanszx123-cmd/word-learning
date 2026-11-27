"use client";
import { useActionState, useState } from "react";
import { Search, ShieldCheck, Plus, Pencil } from "lucide-react";
import { saveAdmin } from "@/app/admin/actions";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Input } from "./ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
type Admin = {
  id: string;
  name: string;
  email: string;
  created: string;
  role: "system" | "admin";
  status: "active" | "disabled";
};
export function AdminUsers({
  users,
  currentId,
}: {
  users: Admin[];
  currentId: string;
}) {
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<Admin | "new" | null>(null);
  const filtered = users.filter((u) =>
    (u.name + u.email).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="page-title">
        <div>
          <h1>管理员管理</h1>
          <p>查看工作空间成员，一起维护优质学习内容。</p>
        </div>
        <Button className="h-10 px-4" onClick={() => setEditor("new")}>
          <Plus size={17} />
          新建管理员
        </Button>
      </div>
      <div className="mb-7 flex items-start gap-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
        <ShieldCheck className="shrink-0 text-primary" size={23} />
        <div>
          <h2 className="text-sm font-semibold">共同管理，让协作更简单</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            普通管理员可管理词书；系统管理员还可创建和编辑管理员、分配角色。
          </p>
        </div>
      </div>
      <section className="overflow-hidden rounded-xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <h2 className="font-semibold">
            全部管理员{" "}
            <span className="ml-2 text-sm font-normal text-slate-400">
              {users.length}
            </span>
          </h2>
          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />
            <Input
              aria-label="搜索管理员"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索姓名或邮箱…"
              className="pl-10"
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70">
              <TableHead className="pl-6">管理员</TableHead>
              <TableHead>邮箱</TableHead>
              <TableHead>角色</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>注册时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="py-5 pl-6">
                  <div className="flex items-center gap-3">
                    <span className="avatar">{u.name.slice(0, 1)}</span>
                    <span className="font-medium">
                      {u.name}
                      {u.id === currentId && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          （你）
                        </span>
                      )}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-slate-500">{u.email}</TableCell>
                <TableCell>
                  <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs text-primary">
                    {u.role === "system" ? "系统管理员" : "普通管理员"}
                  </span>
                </TableCell>
                <TableCell>
                  <span
                    className={`status ${u.status === "active" ? "published" : "draft"}`}
                  >
                    <span />
                    {u.status === "active" ? "正常" : "已停用"}
                  </span>
                </TableCell>
                <TableCell className="text-slate-500">{u.created}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditor(u)}
                    aria-label={`编辑${u.name}`}
                  >
                    <Pencil size={14} />
                    编辑
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!filtered.length && (
          <p className="py-16 text-center text-sm text-slate-500">
            没有找到匹配的管理员，请尝试其他姓名或邮箱。
          </p>
        )}
        <div className="border-t p-5 text-xs text-slate-500">
          共 {filtered.length} 位管理员
        </div>
      </section>
      <Dialog
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open) setEditor(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogTitle>
            {editor === "new" ? "新建管理员" : "编辑管理员"}
          </DialogTitle>
          <DialogDescription>
            设置管理员信息与角色；修改密码后，该账号已有登录会话将失效。
          </DialogDescription>
          {editor && (
            <AdminEditor
              key={editor === "new" ? "new" : editor.id}
              admin={editor === "new" ? undefined : editor}
              isSelf={editor !== "new" && editor.id === currentId}
              onClose={() => setEditor(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AdminEditor({
  admin,
  isSelf,
  onClose,
}: {
  admin?: Admin;
  isSelf: boolean;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState(saveAdmin, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={admin?.id || ""} />
      <div className="space-y-2">
        <Label htmlFor="admin-name">姓名</Label>
        <Input
          id="admin-name"
          name="name"
          required
          maxLength={40}
          defaultValue={admin?.name}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-email">邮箱</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="off"
          required
          maxLength={254}
          defaultValue={admin?.email}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-role">角色</Label>
        <select
          id="admin-role"
          name="role"
          disabled={isSelf}
          defaultValue={admin?.role || "admin"}
          className="form-select w-full"
        >
          <option value="admin">普通管理员</option>
          <option value="system">系统管理员</option>
        </select>
        {isSelf && <input type="hidden" name="role" value={admin?.role} />}
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-status">状态</Label>
        <select
          id="admin-status"
          name="status"
          disabled={isSelf}
          defaultValue={admin?.status || "active"}
          className="form-select w-full"
        >
          <option value="active">正常</option>
          <option value="disabled">停用</option>
        </select>
        {isSelf && <input type="hidden" name="status" value={admin?.status} />}
        {isSelf && (
          <p className="text-xs text-slate-500">
            不能修改自己的角色或状态，请由其他系统管理员操作。
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-password">
          {admin ? "重置密码（留空则不修改）" : "初始密码"}
        </Label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          required={!admin}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          placeholder="8–128 位"
        />
      </div>
      {state.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {state.success}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-3">
        <Button variant="outline" type="button" onClick={onClose}>
          关闭
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "正在保存…" : "保存管理员"}
        </Button>
      </div>
    </form>
  );
}
