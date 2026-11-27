import type { WordContent } from '@/db/schema'

export type LearningBook = {
  id: string
  bookId: string
  title: string
  wordCount: number
  coverUrl: string
  tags: string[]
}

export type LearningWord = {
  id: string
  bookId: string
  wordRank: number | null
  headWord: string
  content: WordContent | null
}
