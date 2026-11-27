import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import type { MockBook, MockProgress } from '@/lib/mock-data'
import { progressPercent } from '@/lib/mock-data'

export default function ProgressListItem({ book, progress }: { book: MockBook; progress: MockProgress }) {
  const percent = progressPercent(progress)
  return (
    <Link href={`/books/${book.bookId}/learn`} className="block rounded-2xl border border-border bg-card p-4 transition hover:border-[#ffb1a5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="flex items-start justify-between gap-3">
        <div><h3 className="font-bold tracking-tight">{book.title}</h3><p className="mt-1 text-xs text-muted-foreground">最近学习 · {progress.lastStudiedAt.startsWith('2026-11-13') ? '今天' : '3 天前'}</p></div>
        <div className="flex items-center gap-1 text-sm font-semibold"><span>{percent}%</span><ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" /></div>
      </div>
      <div className="mt-4 flex items-center gap-3"><Progress value={percent} className="flex-1" /><span className="text-xs tabular-nums text-muted-foreground">{progress.learnedCount}/{progress.totalCount}</span></div>
    </Link>
  )
}
