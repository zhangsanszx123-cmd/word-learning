'use client'

import { BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import WordDetails from '@/components/word-details'
import WordPronunciation from '@/components/word-pronunciation'
import type { getWordContentView } from '@/lib/word-content'

type View = ReturnType<typeof getWordContentView>

export default function WordDetailDialog({ view }: { view: View }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="mt-3 shrink-0 rounded-full px-5">
          <BookOpen aria-hidden="true" />完整释义
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[88dvh] flex-col overflow-y-hidden sm:max-h-[85dvh] sm:max-w-[520px]">
        <DialogHeader className="shrink-0">
          <DialogTitle className="break-words">{view.wordHead}</DialogTitle>
          <DialogDescription>完整释义、例句与词汇拓展</DialogDescription>
        </DialogHeader>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          {(view.ukphone || view.usphone || view.phone) && (
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {view.ukphone && <span>英 /{view.ukphone}/</span>}
              {view.usphone && <span>美 /{view.usphone}/</span>}
              {!view.ukphone && !view.usphone && <span>/{view.phone}/</span>}
            </p>
          )}
          <WordPronunciation word={view.wordHead} className="mt-4 items-start" />
          <WordDetails view={view} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
