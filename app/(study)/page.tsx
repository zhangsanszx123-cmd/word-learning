import type { Metadata } from 'next'
import AppHeader from '@/components/app-header'
import BookCard from '@/components/book-card'
import BottomTabs from '@/components/bottom-tabs'
import MobileShell from '@/components/mobile-shell'
import RecentLearningCard from '@/components/recent-learning-card'
import { getCurrentUser } from '@/lib/auth'
import { getPublishedBookCatalog } from '@/lib/book-catalog'

export const metadata: Metadata = { title: '首页' }
// Both areas share the same books; load the current published catalog per request.
export const dynamic = 'force-dynamic'

export default async function Home() {
  const user = await getCurrentUser()
  const { books, progress: learningProgress } = await getPublishedBookCatalog(user?.id)
  const recent = learningProgress[0] ?? null
  const recentBook = recent ? books.find(book => book.bookId === recent.bookId) : null

  return (
    <MobileShell withTabs>
      <AppHeader loggedIn={Boolean(user)} />
      <div className="px-5 pb-8 pt-5">
        <section>
          <p className="text-sm font-semibold text-[#d94736]">{user ? `你好，${user.name}` : '今天想学哪一本？'}</p>
          <h1 className="mt-2 text-[2rem] font-bold leading-[1.15] tracking-[-0.045em] text-foreground">
            {user ? '继续积累，记住更多。' : '选择一本单词书，开始学习。'}
          </h1>
          <p className="mt-3 max-w-[34ch] text-sm leading-6 text-muted-foreground">每天一点点，让新单词顺着记忆留下来。</p>
        </section>

        {recent && recentBook && (
          <section className="mt-8" aria-labelledby="recent-title">
            <div className="mb-3 flex items-end justify-between">
              <h2 id="recent-title" className="text-lg font-bold tracking-tight">最近学习</h2>
              <span className="text-xs text-muted-foreground">{new Date(recent.lastStudiedAt).toLocaleDateString("zh-CN")}</span>
            </div>
            <RecentLearningCard book={recentBook} progress={recent} />
          </section>
        )}

        <section className="mt-9" aria-labelledby="all-books-title">
          <div className="mb-4">
            <h2 id="all-books-title" className="text-lg font-bold tracking-tight">所有单词书</h2>
            <p className="mt-1 text-xs text-muted-foreground">选择适合你的词汇范围</p>
          </div>
          {!books.length && <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">暂无已发布的单词书，请稍后再来。</p>}
          <div className="grid grid-cols-2 gap-3">
            {books.map((book) => {
              const progress = learningProgress.find((item) => item.bookId === book.bookId) ?? null
              const target = `/books/${book.bookId}/learn`
              const href = target
              return <BookCard key={book.id} book={book} progress={progress} href={href} />
            })}
          </div>
        </section>
      </div>
      <BottomTabs />
    </MobileShell>
  )
}
