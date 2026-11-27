'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Home, Check, RotateCcw } from 'lucide-react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import WordPronunciation from '@/components/word-pronunciation'
import WordDetailDialog from '@/components/word-detail-dialog'
import WordSummary from '@/components/word-summary'
import type { LearningBook, LearningWord } from '@/lib/learning-types'
import { getWordContentView } from '@/lib/word-content'

export default function LearningExperience({ book, word, index, totalWords }: { book: LearningBook; word: LearningWord | null; index: number; totalWords: number }) {
  const router = useRouter()
  const [completed, setCompleted] = useState(false)
  const [isPending, startTransition] = useTransition()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const currentNumber = completed ? totalWords : Math.min(index + 1, totalWords)
  const percent = totalWords ? Math.round((currentNumber / totalWords) * 100) : 0

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
    headingRef.current?.focus({ preventScroll: true })
  }, [index, word?.id, completed])

  function previous() {
    if (isPending || index <= 0) return
    startTransition(() => router.push(`/books/${encodeURIComponent(book.bookId)}/learn?index=${index - 1}`))
  }

  function next() {
    if (isPending) return
    if (index >= totalWords - 1) setCompleted(true)
    else startTransition(() => router.push(`/books/${encodeURIComponent(book.bookId)}/learn?index=${index + 1}`))
  }

  function restart() {
    setCompleted(false)
    if (index > 0) startTransition(() => router.replace(`/books/${encodeURIComponent(book.bookId)}/learn?index=0`))
  }

  return (
    <main className="h5-shell learning-page flex h-dvh flex-col overflow-hidden bg-[#f7f6f2]">
      <header className="learning-header z-20 shrink-0 border-b border-border bg-[#f7f6f2]/95 px-4 pb-3 pt-[max(16px,env(safe-area-inset-top))] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <Button asChild variant="ghost" size="icon"><Link href="/" aria-label="返回首页" title="返回首页"><Home className="h-5 w-5" aria-hidden="true" /></Link></Button>
          <div className="min-w-0 flex-1 text-center"><p className="truncate text-sm font-bold">{book.title}</p><p className="mt-0.5 text-xs tabular-nums text-muted-foreground">{currentNumber}/{totalWords}</p></div>
          <div className="h-11 w-11" aria-hidden="true" />
        </div>
        <Progress value={percent} className="mt-3 h-1.5" aria-label={`学习进度 ${percent}%`} />
      </header>

      {!completed && word && <nav aria-label="切换单词" className="pointer-events-none fixed left-1/2 top-1/2 z-30 flex w-full max-w-[480px] -translate-x-1/2 -translate-y-1/2 justify-between px-0.5">
            <Button type="button" variant="ghost" size="icon" className="pointer-events-auto h-14 w-11 rounded-full border border-border bg-white/95 shadow-sm [&_svg]:h-7 [&_svg]:w-7 text-muted-foreground hover:text-foreground disabled:opacity-25" onClick={previous} disabled={isPending || index === 0} aria-label="上一个单词" title="上一个单词"><ChevronLeft className="h-7 w-7" aria-hidden="true" /></Button>
            <Button type="button" variant="ghost" size="icon" className="pointer-events-auto h-14 w-11 rounded-full border border-border bg-white/95 shadow-sm [&_svg]:h-7 [&_svg]:w-7 text-muted-foreground hover:text-foreground" onClick={next} disabled={isPending} aria-label={index >= totalWords - 1 ? '完成学习' : '下一个单词'} title={index >= totalWords - 1 ? '完成学习' : '下一个单词'}><ChevronRight className="h-7 w-7" aria-hidden="true" /></Button>
      </nav>}

      {completed ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-[#dff3e8] text-[#21764b]"><Check className="h-11 w-11 stroke-[2.5]" aria-hidden="true" /></div>
          <p className="mt-7 text-sm font-semibold text-[#d94736]">学习完成</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em]">这本单词书学完了</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">你已完成本次学习中的 {totalWords} 个单词。</p>
          <Button asChild size="lg" className="mt-8 w-full"><Link href="/">返回首页</Link></Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost" size="lg" className="mt-2 w-full"><RotateCcw aria-hidden="true" />重新学习</Button></AlertDialogTrigger>
            <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>重新学习这本书？</AlertDialogTitle><AlertDialogDescription>当前学习位置会回到第一个单词。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction onClick={restart}>重新开始</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
          </AlertDialog>
        </div>
      ) : word ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <Card aria-busy={isPending} className="learning-card relative flex min-h-0 w-full flex-1 flex-col items-center rounded-none border-0 bg-white px-16 py-5 text-center break-words">
            <span role="status" className="sr-only">{isPending ? '正在加载单词…' : ''}</span>
            {(() => {
              const view = getWordContentView(word.content, word.headWord)
              return <>
                <h1 ref={headingRef} tabIndex={-1} className="learning-head shrink-0 max-w-full break-words text-[2.5rem] font-bold leading-tight tracking-[-0.055em] text-[#14213d] outline-none">{view.wordHead}</h1>
                {(view.ukphone || view.usphone || view.phone) && <p className="learning-phonetics mt-2 shrink-0 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">{view.ukphone && <span>英 /{view.ukphone}/</span>}{view.usphone && <span>美 /{view.usphone}/</span>}{!view.ukphone && !view.usphone && <span>/{view.phone}/</span>}</p>}
                <WordPronunciation word={view.wordHead} className="learning-voice mt-3 shrink-0" />
                <WordSummary key={`summary-${word.id}`} view={view} />
                <WordDetailDialog key={`details-${word.id}`} view={view} />
              </>
            })()}
          </Card>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center px-6 text-center"><div><h1 className="text-2xl font-bold">这本书暂时没有单词</h1><p className="mt-2 text-sm text-muted-foreground">请返回首页选择其他单词书。</p><Button asChild className="mt-6"><Link href="/">返回首页</Link></Button></div></div>
      )}


    </main>
  )
}
