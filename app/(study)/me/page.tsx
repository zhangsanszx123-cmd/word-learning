import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Library, UserRound } from 'lucide-react'
import AuthPopup from '@/components/auth-popup'
import BottomTabs from '@/components/bottom-tabs'
import LogoutButton from '@/components/logout-button'
import MobileShell from '@/components/mobile-shell'
import ProgressListItem from '@/components/progress-list-item'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/auth'
import { getMockBook, mockProgress } from '@/lib/mock-data'
import { safeRedirectPath } from '@/lib/safe-redirect'

export const metadata: Metadata = { title: '我的' }

export default async function MePage({ searchParams }: { searchParams: Promise<{ auth?: string; redirect?: string }> }) {
  const user = await getCurrentUser()
  const query = await searchParams
  const authMode = query.auth === 'register' ? 'register' : query.auth === 'login' ? 'login' : null
  const redirectTo = safeRedirectPath(query.redirect, '/')

  return (
    <MobileShell withTabs>
      <div className="px-5 pb-8 pt-7">
        <h1 className="text-[2rem] font-bold tracking-[-0.045em]">我的</h1>
        {user ? (
          <>
            <Card className="mt-6 border-0 bg-[#14213d] p-5 text-white">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-[#ff806e] text-[#14213d]"><UserRound className="h-7 w-7" aria-hidden="true" /></div>
                <div className="min-w-0"><p className="font-bold">{user.name}</p><p className="mt-1 truncate text-sm text-[#bdc9e5]">{user.email}</p></div>
              </div>
            </Card>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Card className="p-4"><BookOpen className="h-5 w-5 text-[#d94736]" aria-hidden="true" /><p className="mt-4 text-2xl font-bold tabular-nums">3</p><p className="mt-1 text-xs text-muted-foreground">已学习单词</p></Card>
              <Card className="p-4"><Library className="h-5 w-5 text-[#d94736]" aria-hidden="true" /><p className="mt-4 text-2xl font-bold tabular-nums">2</p><p className="mt-1 text-xs text-muted-foreground">学习中的词书</p></Card>
            </div>

            <section className="mt-8" aria-labelledby="my-progress-title">
              <h2 id="my-progress-title" className="text-lg font-bold tracking-tight">学习进度</h2>
              <div className="mt-3 space-y-3">
                {mockProgress.map((progress) => {
                  const book = getMockBook(progress.bookId)
                  return book ? <ProgressListItem key={progress.id} book={book} progress={progress} /> : null
                })}
              </div>
            </section>
            <div className="mt-8"><LogoutButton /></div>
          </>
        ) : (
          <div className="flex min-h-[65dvh] flex-col items-center justify-center text-center">
            <div className="relative grid h-24 w-24 place-items-center rounded-[28px] bg-[#14213d] text-white">
              <BookOpen className="h-10 w-10" aria-hidden="true" /><span className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-[#ff6b57]" aria-hidden="true" />
            </div>
            <h2 className="mt-7 text-2xl font-bold tracking-tight">登录后保存学习进度</h2>
            <p className="mt-3 max-w-[28ch] text-sm leading-6 text-muted-foreground">跨设备继续上一次的位置，让每一本单词书都有始有终。</p>
            <Button asChild size="lg" className="mt-7 w-full max-w-[300px]"><Link href="/me?auth=login&redirect=%2F">登录 / 注册</Link></Button>
          </div>
        )}
      </div>
      <BottomTabs />
      {!user && authMode && <AuthPopup mode={authMode} redirectTo={redirectTo} />}
    </MobileShell>
  )
}
