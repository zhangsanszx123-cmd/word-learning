import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'
import MobileShell from '@/components/mobile-shell'
import WordPronunciation from '@/components/word-pronunciation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getLearningBookByBookId, getLearningWordById } from '@/lib/learning-data'
import { getWordContentView } from '@/lib/word-content'

export const metadata: Metadata = { title: '单词详情' }

export default async function WordDetailPage({ params, searchParams }: { params: Promise<{ wordId: string }>; searchParams: Promise<{ index?: string }> }) {
  const { wordId } = await params
  const record = await getLearningWordById(wordId)
  if (!record) notFound()
  const book = await getLearningBookByBookId(record.bookId)
  if (!book) notFound()
  const content = getWordContentView(record.content, record.headWord)
  const index = Number((await searchParams).index)
  const returnHref = Number.isInteger(index) && index >= 0
    ? `/books/${record.bookId}/learn?index=${index}`
    : `/books/${record.bookId}/learn`
  const translations = content.translations
  const sentences = content.sentences
  const cnTitle = translations.find((item) => item.descCn)?.descCn || '中文释义'
  const enTitle = translations.find((item) => item.descOther)?.descOther || '英文释义'

  return (
    <MobileShell className="pb-10">
      <header className="sticky top-0 z-20 flex items-center border-b border-border bg-[#f7f6f2]/95 px-4 pb-3 pt-[max(16px,env(safe-area-inset-top))] backdrop-blur">
        <Button asChild variant="ghost" size="icon"><Link href={returnHref} aria-label="返回学习页"><ArrowLeft /></Link></Button>
        <h1 className="flex-1 pr-11 text-center text-sm font-bold">单词详情</h1>
      </header>
      <article className="px-5 pt-8">
        <p className="text-sm font-semibold text-[#d94736]">{book?.title}</p>
        <h2 className="mt-2 break-words text-[2.8rem] font-bold leading-tight tracking-[-0.055em] text-[#14213d]">{content.wordHead}</h2>
        <WordPronunciation word={content.wordHead} className="mt-5 items-start" />

        {translations.length > 0 && (
          <section className="mt-9" aria-labelledby="cn-title"><h3 id="cn-title" className="text-sm font-bold text-muted-foreground">{cnTitle}</h3><div className="mt-3 space-y-3">{translations.map((item, index) => <Card key={`${item.pos}-${index}`} className="p-4"><div className="flex items-start gap-3"><span className="shrink-0 rounded-md bg-[#fff0ed] px-2 py-1 text-xs font-bold text-[#b93d2e]">{item.pos || '释义'}</span><p className="min-w-0 pt-0.5 leading-6">{item.tranCn}</p></div></Card>)}</div></section>
        )}

        {translations.some((item) => item.tranOther) && (
          <section className="mt-8" aria-labelledby="en-title"><h3 id="en-title" className="text-sm font-bold text-muted-foreground">{enTitle}</h3><div className="mt-3 space-y-3">{translations.filter((item) => item.tranOther).map((item, index) => <p key={`${item.pos}-${index}`} className="rounded-2xl border-l-4 border-[#ff806e] bg-white p-4 text-sm leading-7 text-[#243457]">{item.tranOther}</p>)}</div></section>
        )}

        {sentences.length > 0 && (
          <section className="mt-8" aria-labelledby="sentence-title"><h3 id="sentence-title" className="text-sm font-bold text-muted-foreground">{content.sentenceTitle}</h3><div className="mt-3 space-y-3">{sentences.map((item, index) => <Card key={`${item.sContent}-${index}`} className="p-5"><p className="font-medium leading-7">{item.sContent}</p>{item.sCn && <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.sCn}</p>}</Card>)}</div></section>
        )}
      </article>
    </MobileShell>
  )
}
