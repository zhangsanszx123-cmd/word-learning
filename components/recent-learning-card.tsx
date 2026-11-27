import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import BookCover from '@/components/book-cover'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { MockBook, MockProgress } from '@/lib/mock-data'
import { progressPercent } from '@/lib/mock-data'

export default function RecentLearningCard({ book, progress }: { book: MockBook; progress: MockProgress }) {
  const percent = progressPercent(progress)
  return (
    <Card className="overflow-hidden border-0 bg-[#14213d] p-4 text-white">
      <div className="flex gap-4">
        <BookCover book={book} compact className="shadow-[0_12px_24px_rgba(3,10,28,.25)]" />
        <div className="min-w-0 flex-1 py-1">
          <p className="text-xs font-medium text-[#aebbd8]">上次学到 · {progress.learnedCount}/{progress.totalCount}</p>
          <h3 className="mt-1.5 text-lg font-bold tracking-tight">{book.title}</h3>
          <div className="mt-4 flex items-center gap-3">
            <Progress value={percent} className="h-1.5 flex-1 bg-white/15" />
            <span className="text-xs font-semibold tabular-nums text-[#ff9b8c]">{percent}%</span>
          </div>
          <Button asChild variant="accent" size="sm" className="mt-4">
            <Link href={`/books/${book.bookId}/learn`}>继续学习<ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </Card>
  )
}
