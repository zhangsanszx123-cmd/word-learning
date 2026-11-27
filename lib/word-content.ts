import type { WordContent } from '@/db/schema'

const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
const list = (value: unknown): Record<string, unknown>[] => Array.isArray(value) ? value.map(record) : []
const text = (value: unknown): string => typeof value === 'string' ? value.trim() : ''

export function getWordContentView(content: WordContent | null | undefined, fallbackHead = '') {
  const word = record(content?.word)
  const details = record(word.content)
  const sentence = record(details.sentence)
  const exam = record(details.realExamSentence)
  return {
    wordId: text(word.wordId),
    wordHead: text(word.wordHead) || fallbackHead,
    translations: list(details.trans).map(row => ({ pos: text(row.pos), tranCn: text(row.tranCn), tranOther: text(row.tranOther), descCn: text(row.descCn), descOther: text(row.descOther) })),
    sentenceTitle: text(sentence.desc) || '例句',
    sentences: list(sentence.sentences).map(row => ({ sContent: text(row.sContent), sCn: text(row.sCn) })),
    ukphone: text(details.ukphone), usphone: text(details.usphone), phone: text(details.phone),
    examSentences: list(exam.sentences).map(row => ({ sContent: text(row.sContent), sCn: text(row.sCn), source: Object.values(record(row.sourceInfo)).filter(value => typeof value === 'string').join(' · ') })),
    phrases: list(record(details.phrase).phrases).map(row => ({ phrase: text(row.pContent), meaning: text(row.pCn) })),
    synonyms: list(record(details.syno).synos).map(row => ({ pos: text(row.pos), meaning: text(row.tran), words: list(row.hwds).map(item => text(item.w)).filter(Boolean).join(', ') })),
    memory: text(record(details.remMethod).val),
    related: list(record(details.relWord).rels).map(row => ({ pos: text(row.pos), words: list(row.words).map(item => ({ head: text(item.hwd), meaning: text(item.tran) })) })),
  }
}
