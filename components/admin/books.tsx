"use client";
import Image from "next/image";
import { WordImport } from "./word-import";
import { useActionState, useState, useTransition } from "react";
import {
  Upload,
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { saveBook, deleteBook, type Result } from "@/app/admin/actions";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
export type BookListItem = {
  id: string;
  title: string;
  wordCount: number;
  coverUrl: string;
  bookId: string;
  tags: string[];
  updatedAt: string;
  linkedWordCount: number;
};

function Cover({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span
      title="封面暂时无法加载"
      className="flex h-16 w-12 items-center justify-center rounded-md bg-indigo-50 text-primary"
    >
      <BookOpen size={22} />
    </span>
  ) : (
    <Image
      src={url}
      alt={`${title}封面`}
      width={48}
      height={64}
      unoptimized
      onError={() => setFailed(true)}
      className="h-16 w-12 rounded-md border bg-slate-50 object-cover"
    />
  );
}
export function Books({ books }: { books: BookListItem[] }) {
  const [importing, setImporting] = useState<BookListItem | null>(null);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<BookListItem | "new" | null>(null);
  const [deleting, setDeleting] = useState<BookListItem | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const tags = [...new Set(books.flatMap((b) => b.tags))].sort();
  const filtered = books.filter(
    (b) =>
      `${b.title} ${b.bookId} ${b.tags.join(" ")}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!tag || b.tags.includes(tag)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, pages);
  const shown = filtered.slice((currentPage - 1) * 10, currentPage * 10);
  return (
    <>
      {importing && <WordImport book={importing} onClose={() => setImporting(null)} onSaved={(message) => { setImporting(null); setNotice(message); }} />}
      <div className="page-title">
        <div>
          <h1>单词书管理</h1>
          <p>录入词书信息，整理每一份学习内容。</p>
        </div>
        <Button
          className="h-10 px-4"
          onClick={() => {
            setNotice("");
            setEditor("new");
          }}
        >
          <Plus size={17} />
          新建单词书
        </Button>
      </div>
      <div className="mb-7 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border bg-white px-5 py-4 text-sm text-slate-500">
        <span>
          单词书{" "}
          <strong className="ml-2 text-lg font-semibold text-slate-800">
            {books.length}
          </strong>
        </span>
        <span>
          录入单词数量{" "}
          <strong className="ml-2 text-lg font-semibold text-slate-800">
            {books.reduce((n, b) => n + b.wordCount, 0).toLocaleString()}
          </strong>
        </span>
        <span>
          已关联单词{" "}
          <strong className="ml-2 text-lg font-semibold text-slate-800">
            {books.reduce((n, b) => n + b.linkedWordCount, 0).toLocaleString()}
          </strong>
        </span>
      </div>
      {notice && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {notice}
        </p>
      )}
      <section className="overflow-hidden rounded-xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <div className="relative w-full sm:max-w-80">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />
            <Input
              aria-label="搜索单词书"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="搜索标题、bookId 或标签…"
              className="pl-10"
            />
          </div>
          <select
            aria-label="筛选标签"
            value={tag}
            onChange={(e) => {
              setTag(e.target.value);
              setPage(1);
            }}
            className="form-select min-w-36"
          >
            <option value="">全部标签</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70">
              <TableHead className="pl-6">封面</TableHead>
              <TableHead>标题</TableHead>
              <TableHead>单词数量</TableHead>
              <TableHead>bookId</TableHead>
              <TableHead>标签</TableHead>
              <TableHead>更新时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((book) => (
              <TableRow key={book.id}>
                <TableCell className="py-4 pl-6">
                  <Cover
                    key={book.coverUrl}
                    url={book.coverUrl}
                    title={book.title}
                  />
                </TableCell>
                <TableCell className="max-w-64 whitespace-normal font-medium">
                  {book.title}
                </TableCell>
                <TableCell>
                  <span>{book.wordCount.toLocaleString()}</span>
                  <p className="mt-1 text-xs text-slate-400">
                    已关联 {book.linkedWordCount.toLocaleString()}
                  </p>
                </TableCell>
                <TableCell className="font-mono text-xs text-slate-500">
                  {book.bookId}
                </TableCell>
                <TableCell className="max-w-60">
                  <div className="flex flex-wrap gap-1.5">
                    {book.tags.length ? (
                      book.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-indigo-50 px-2 py-1 text-xs text-primary"
                        >
                          {t}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-slate-500">
                  {book.updatedAt.slice(0, 10)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setNotice(""); setImporting(book); }} aria-label={`向${book.title}导入单词`}><Upload size={15} />导入单词</Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`编辑${book.title}`}
                      onClick={() => {
                        setNotice("");
                        setEditor(book);
                      }}
                    >
                      <Pencil size={14} />
                      编辑
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`删除${book.title}`}
                      onClick={() => {
                        setDeleteError("");
                        setDeleting(book);
                      }}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!shown.length && (
          <div className="px-5 py-16 text-center">
            <BookOpen className="mx-auto mb-4 text-slate-300" size={32} />
            <h2 className="font-medium">
              {books.length ? "没有找到匹配的单词书" : "还没有单词书"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {books.length
                ? "请尝试其他关键词或标签。"
                : "点击“新建单词书”，录入第一本词书。"}
            </p>
          </div>
        )}
        <div className="flex items-center justify-between border-t p-5 text-xs text-slate-500">
          <span>共 {filtered.length} 本单词书</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="上一页"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeft />
            </Button>
            <span className="px-2">
              {currentPage} / {pages}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="下一页"
              disabled={currentPage >= pages}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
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
            {editor === "new" ? "新建单词书" : "编辑单词书"}
          </DialogTitle>
          <DialogDescription>
            填写词书信息，通过相同 bookId 关联已导入的单词。
          </DialogDescription>
          {editor && (
            <BookEditor
              key={editor === "new" ? "new" : editor.id}
              book={editor === "new" ? undefined : editor}
              onClose={() => setEditor(null)}
              onSaved={() => {
                setEditor(null);
                setNotice("单词书已保存");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !pending) setDeleting(null);
        }}
      >
        <DialogContent>
          <DialogTitle>删除单词书？</DialogTitle>
          <DialogDescription>
            “{deleting?.title}”以及 words 表中 bookId 为“{deleting?.bookId}”的
            {deleting?.linkedWordCount ?? 0}{" "}
            条关联单词将被永久删除，且无法恢复。
          </DialogDescription>
          {deleteError && (
            <p role="alert" className="text-sm text-red-600">
              {deleteError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => setDeleting(null)}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  try {
                    const result = await deleteBook(deleting!.id);
                    if (result.error) setDeleteError(result.error);
                    else {
                      setDeleting(null);
                      setNotice(result.success || "单词书已删除");
                    }
                  } catch {
                    setDeleteError("删除失败，请重试。");
                  }
                })
              }
            >
              {pending ? "正在删除…" : "确认删除"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
function BookEditor({
  book,
  onClose,
  onSaved,
}: {
  book?: BookListItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [fields, setFields] = useState({
    title: book?.title || "",
    wordCount: String(book?.wordCount ?? 0),
    coverUrl: book?.coverUrl || "",
    bookId: book?.bookId || "",
    tags: book?.tags.join(", ") || "",
  });
  const [state, action, pending] = useActionState(
    async (previous: Result, form: FormData): Promise<Result> => {
      try {
        const result = await saveBook(previous, form);
        if (result.success) onSaved();
        return result;
      } catch {
        return { error: "保存失败，请刷新页面或重新登录后重试。" };
      }
    },
    {},
  );
  const update = (key: keyof typeof fields, value: string) =>
    setFields((previous) => ({ ...previous, [key]: value }));
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={book?.id || ""} />
      <div className="space-y-2">
        <Label htmlFor="book-title">标题</Label>
        <Input
          id="book-title"
          name="title"
          required
          maxLength={120}
          value={fields.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="例如：高中英语选修九"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="book-word-count">单词数量</Label>
        <Input
          id="book-word-count"
          name="wordCount"
          type="number"
          required
          min={0}
          max={2147483647}
          step={1}
          value={fields.wordCount}
          onChange={(e) => update("wordCount", e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="book-cover-url">封面 URL</Label>
        <Input
          id="book-cover-url"
          name="coverUrl"
          type="url"
          required
          maxLength={2048}
          value={fields.coverUrl}
          onChange={(e) => update("coverUrl", e.target.value)}
          placeholder="https://example.com/cover.jpg"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="book-book-id">bookId</Label>
        <Input
          id="book-book-id"
          name="bookId"
          required
          maxLength={128}
          value={fields.bookId}
          onChange={(e) => update("bookId", e.target.value)}
          placeholder="例如：PEPGaoZhong_9"
        />
        <p className="text-xs leading-5 text-slate-500">
          须与单词数据中的 bookId 一致。修改后会同步更新原有关联单词的 bookId。
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="book-tags">标签（逗号分割）</Label>
        <Input
          id="book-tags"
          name="tags"
          value={fields.tags}
          onChange={(e) => update("tags", e.target.value)}
          placeholder="高中英语, 人教版, 选修"
        />
        <p className="text-xs text-slate-500">
          选填，最多 30 个标签，重复标签会自动合并。
        </p>
      </div>
      {state.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-3">
        <Button
          variant="outline"
          type="button"
          disabled={pending}
          onClick={onClose}
        >
          取消
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "正在保存…" : "保存单词书"}
        </Button>
      </div>
    </form>
  );
}
