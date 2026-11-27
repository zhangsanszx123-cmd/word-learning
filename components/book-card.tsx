import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import BookCover from '@/components/book-cover'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { MockBook, MockProgress } from '@/lib/mock-data'
import { progressPercent } from '@/lib/mock-data'

export default function BookCard({ book, progress, href }: { book: MockBook; progress?: MockProgress | null; href: string }) {
  const percent = progress ? progressPercent(progress) : null
  return (
    <Link href={href} className="group min-w-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" aria-label={`学习${book.title}`}>
      <article className="h-full rounded-2xl border border-border bg-card p-3 transition group-hover:-translate-y-0.5 group-hover:border-[#ffb1a5] group-active:translate-y-0">
        <BookCover book={book} />
        <div className="px-1 pb-1 pt-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 text-[15px] font-bold leading-5 tracking-tight text-foreground">{book.title}</h3>
            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-[#d94736]" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{book.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary">{book.wordCount} 词</Badge>
            <Badge variant="outline">{book.tags[0]}</Badge>
          </div>
          {percent !== null && (
            <div className="mt-3" aria-label={`学习进度 ${percent}%`}>
              <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground"><span>已学习</span><span>{percent}%</span></div>
              <Progress value={percent} className="h-1.5" />
            </div>
          )}
        </div>
      </article>
    </Link>
  )
}
