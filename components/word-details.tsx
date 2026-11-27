import type { getWordContentView } from '@/lib/word-content'

type View = ReturnType<typeof getWordContentView>
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mt-7 w-full border-t border-border pt-6 text-left"><h2 className="mb-3 text-sm font-bold text-muted-foreground">{title}</h2><div className="space-y-4 text-sm leading-7">{children}</div></section>
}
export default function WordDetails({ view }: { view: View }) {
  return <div className="w-full min-w-0 break-words">
    {view.translations.length > 0 && <Section title="完整释义">{view.translations.map((item, i) => <div key={i}><p className="font-semibold text-[#243457]">{item.pos && <span className="mr-2 text-xs text-[#b93d2e]">{item.pos}</span>}{item.tranCn}</p>{item.tranOther && <p className="mt-1 text-muted-foreground">{item.tranOther}</p>}</div>)}</Section>}
    {view.sentences.length > 0 && <Section title={view.sentenceTitle}>{view.sentences.map((item, i) => <div key={i}><p className="font-medium">{item.sContent}</p>{item.sCn && <p className="mt-1 text-muted-foreground">{item.sCn}</p>}</div>)}</Section>}
    {view.phrases.length > 0 && <Section title="常用短语">{view.phrases.map((item, i) => <div key={i}><p className="font-medium">{item.phrase}</p><p className="text-muted-foreground">{item.meaning}</p></div>)}</Section>}
    {view.synonyms.length > 0 && <Section title="近义词">{view.synonyms.map((item, i) => <div key={i}><p><span className="mr-2 text-xs text-[#b93d2e]">{item.pos}</span>{item.words}</p><p className="text-muted-foreground">{item.meaning}</p></div>)}</Section>}
    {view.memory && <Section title="记忆方法"><p>{view.memory}</p></Section>}
    {view.related.length > 0 && <Section title="同根词">{view.related.map((item, i) => <div key={i}><p className="mb-1 text-xs font-semibold text-[#b93d2e]">{item.pos}</p>{item.words.map((word, j) => <p key={j}><span className="font-medium">{word.head}</span><span className="ml-2 text-muted-foreground">{word.meaning}</span></p>)}</div>)}</Section>}
    {view.examSentences.length > 0 && <Section title="真题例句">{view.examSentences.map((item, i) => <div key={i}><p>{item.sContent}</p>{item.sCn && <p className="mt-1 text-muted-foreground">{item.sCn}</p>}{item.source && <p className="mt-1 text-xs text-muted-foreground">{item.source}</p>}</div>)}</Section>}
  </div>
}
