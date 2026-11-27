"use client";
import { useActionState, useState } from "react";
import { importBookWords, type Result } from "@/app/admin/actions";
import { MAX_IMPORT_BYTES } from "@/lib/admin/word-import";
import type { BookListItem } from "./books";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
export function WordImport({ book, onClose, onSaved }: { book: BookListItem; onClose: () => void; onSaved: (message: string) => void }) {
  const [fileError, setFileError] = useState("");
  const [selected, setSelected] = useState(false);
  const [state, action, pending] = useActionState(async (previous: Result, form: FormData): Promise<Result> => {
    try {
      const result = await importBookWords(previous, form);
      if (result.success) onSaved(result.success);
      return result;
    } catch { return { error: "上传失败，请检查网络或重新登录后重试。" }; }
  }, {});
  return <Dialog open onOpenChange={(open) => { if (!open && !pending) onClose(); }}>
    <DialogContent showCloseButton={!pending} className="sm:max-w-lg">
      <DialogTitle>导入单词</DialogTitle>
      <DialogDescription>导入到「{book.title}」，文件中的 bookId 必须为 {book.bookId}。</DialogDescription>
      <form action={action} className="space-y-5" aria-busy={pending}>
        <input type="hidden" name="id" value={book.id} />
        <div className="space-y-2">
          <Label htmlFor="word-import-file">单词文件</Label>
          <Input id="word-import-file" name="file" type="file" accept=".json,.jsonl,.ndjson" required disabled={pending} aria-describedby="word-import-help word-import-error" onChange={(event) => {
            const file = event.target.files?.[0];
            const error = file && file.size > MAX_IMPORT_BYTES ? "文件不能超过 30 MB。" : file && !/\.(json|jsonl|ndjson)$/i.test(file.name) ? "请选择 JSON 或 JSONL 文件。" : "";
            setFileError(error); setSelected(!!file && !error);
          }} />
          <p id="word-import-help" className="text-xs leading-5 text-slate-500">支持 JSON 数组或每行一个 JSON 对象，UTF-8 编码，最大 30 MB。字段包含 wordRank、headWord、content 和 bookId。</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">相同 wordRank 的单词会更新并保留原有记录 ID；新序号会新增。文件以外的已有单词会保留，词书单词数量将自动同步。</div>
        <p id="word-import-error" role="alert" className="text-sm text-red-600">{fileError || state.error}</p>
        {pending && <p role="status" className="text-sm text-slate-500">正在上传并导入，请勿关闭页面…</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={onClose}>取消</Button>
          <Button type="submit" disabled={pending || !selected || !!fileError}>{pending ? "正在导入…" : "开始导入"}</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}
