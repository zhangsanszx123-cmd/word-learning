'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { getWordContentView } from '@/lib/word-content'

type View = ReturnType<typeof getWordContentView>

export default function WordSummary({ view }: { view: View }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState<string[]>(['meaning'])
  const definition = view.translations.find(item => item.tranOther)?.tranOther
  const examples = (view.sentences.length ? view.sentences : view.examSentences).filter(item => item.sContent).slice(0, 2)
  const phrase = view.phrases.find(item => item.phrase)
  const synonym = view.synonyms.find(item => item.words)
  const related = view.related.flatMap(group => group.words).find(item => item.head)
  const extra = phrase ? { title: '常用搭配', head: phrase.phrase, meaning: phrase.meaning } : synonym ? { title: '近义表达', head: synonym.words, meaning: synonym.meaning } : related ? { title: '相关词汇', head: related.head, meaning: related.meaning } : null

  // Measure real text at the current width, keeping only sections that fit.
  // Complete, unabridged content remains available in the details dialog.
  useLayoutEffect(() => {
    const container = containerRef.current
    const measure = measureRef.current
    if (!container || !measure) return
    function fit() {
      const candidates = Array.from(measure!.children) as HTMLElement[]
      candidates.sort((a, b) => Number(a.dataset.priority) - Number(b.dataset.priority))
      let remaining = container!.clientHeight
      const next: string[] = []
      for (const section of candidates) {
        const height = section.getBoundingClientRect().height
        if (height <= remaining) {
          next.push(section.dataset.section!)
          remaining -= height
        }
      }
      setVisible(previous => previous.join('|') === next.join('|') ? previous : next)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(container)
    observer.observe(measure)
    return () => observer.disconnect()
  }, [view])

  const sections = [
    { id: 'meaning', priority: 0, content: <div className="py-2"><p className="line-clamp-2 text-base font-semibold leading-6 text-[#243457]">{view.translations.map((item, i) => <span key={i}>{i > 0 && '；'}{item.pos && <span className="mr-1 text-xs font-medium text-[#b93d2e]">{item.pos}</span>}{item.tranCn || item.tranOther}</span>)}</p></div> },
    ...(definition ? [{ id: 'definition', priority: 2, content: <section aria-label="英文释义" className="py-2"><p className="line-clamp-3 rounded-lg bg-muted/60 px-3 py-2 text-left text-sm leading-6 text-muted-foreground">{definition}</p></section> }] : []),
    ...examples.map((example, i) => ({ id: `example-${i}`, priority: i === 0 ? 1 : 5, content: <section aria-label="例句" className="py-2 text-left"><div className="border-t border-border pt-3">{i === 0 && <h2 className="mb-2 text-xs font-semibold text-muted-foreground">语境例句</h2>}<p className="line-clamp-3 text-sm font-medium leading-6">{example.sContent}</p>{example.sCn && <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{example.sCn}</p>}</div></section> })),
    ...(extra ? [{ id: 'extra', priority: 3, content: <section className="py-2 text-left"><div className="border-t border-border pt-3"><h2 className="mb-1 text-xs font-semibold text-muted-foreground">{extra.title}</h2><p className="line-clamp-1 text-sm font-semibold leading-6">{extra.head}</p><p className="line-clamp-1 text-xs leading-5 text-muted-foreground">{extra.meaning}</p></div></section> }] : []),
    ...(view.memory ? [{ id: 'memory', priority: 4, content: <section className="py-2"><div className="rounded-lg bg-[#fff5f2] p-2 text-left"><h2 className="text-xs font-semibold text-[#b93d2e]">记忆提示</h2><p className="mt-1 line-clamp-2 text-xs leading-5 text-[#243457]">{view.memory}</p></div></section> }] : []),
  ]

  return <div ref={containerRef} data-learning-summary className="relative min-h-0 w-full flex-1 overflow-hidden break-words">
    <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0 -z-10">
      {sections.map(section => <div key={section.id} data-section={section.id} data-priority={section.priority}>{section.content}</div>)}
    </div>
    {sections.filter(section => visible.includes(section.id)).map(section => <div key={section.id}>{section.content}</div>)}
  </div>
}
