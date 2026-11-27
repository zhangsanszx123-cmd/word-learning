import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import LearningExperience from '@/components/learning-experience'
import { getLearningBookByBookId, getLearningWordByBookIdAndIndex, getWordCountByBookId } from '@/lib/learning-data'

export const metadata: Metadata = { title: '单词学习' }

export default async function LearnPage({ params, searchParams }: { params: Promise<{ bookId: string }>; searchParams: Promise<{ index?: string }> }) {
  const { bookId } = await params
  const requestedIndex = Number((await searchParams).index)
  const index = Number.isInteger(requestedIndex) && requestedIndex >= 0 ? requestedIndex : 0
  const [book, totalWords, word] = await Promise.all([
    getLearningBookByBookId(bookId),
    getWordCountByBookId(bookId),
    getLearningWordByBookIdAndIndex(bookId, index),
  ])
  if (!book) notFound()
  if (totalWords > 0 && index >= totalWords) redirect(`/books/${bookId}/learn?index=0`)
  return <LearningExperience book={book} word={word} index={index} totalWords={totalWords} />
}
