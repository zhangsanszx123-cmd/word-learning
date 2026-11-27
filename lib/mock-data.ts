import type { WordContent } from '@/db/schema'

export type MockBook = {
  id: string
  bookId: string
  title: string
  description: string
  wordCount: number
  coverUrl: string
  tags: string[]
  isPublished: boolean
  sortOrder: number
  cover: { background: string; accent: string; shortTitle: string }
}

export type MockProgress = {
  id: string
  bookId: string
  lastWordId: string | null
  lastWordOrder: number
  learnedCount: number
  totalCount: number
  status: 'learning' | 'completed'
  lastStudiedAt: string
}

export type MockWord = {
  id: string
  bookId: string
  wordRank: number
  headWord: string
  content: WordContent
}

export const mockBooks: MockBook[] = [
  {
    id: '25e7d4d2-a87d-4b27-996d-43d0b35ad1a1', bookId: 'PEPGaoZhong_9',
    title: '人教版高中英语', description: '必修教材核心词汇', wordCount: 4, coverUrl: '',
    tags: ['高中', '教材同步'], isPublished: true, sortOrder: 1,
    cover: { background: '#14213d', accent: '#ff806e', shortTitle: 'PEP\n高中英语' },
  },
  {
    id: '73d71e12-ddbd-4f40-8525-4ffbd87ec602', bookId: 'CET4_CORE',
    title: 'CET-4 核心词汇', description: '大学英语四级高频词', wordCount: 4, coverUrl: '',
    tags: ['四级', '高频'], isPublished: true, sortOrder: 2,
    cover: { background: '#e8dff5', accent: '#6f55a8', shortTitle: 'CET-4\nCORE' },
  },
  {
    id: 'a5c31885-e845-4afb-b08f-dff6d4eb7f34', bookId: 'JUNIOR_BASIC',
    title: '初中基础词汇', description: '打牢英语基础', wordCount: 4, coverUrl: '',
    tags: ['初中', '基础'], isPublished: true, sortOrder: 3,
    cover: { background: '#dceee4', accent: '#397a58', shortTitle: 'JUNIOR\nWORDS' },
  },
  {
    id: '38dd6024-f860-4490-9c5d-c5bc0ba98d7c', bookId: 'IELTS_HIGH_FREQ',
    title: '雅思高频词汇', description: '听说读写常见表达', wordCount: 4, coverUrl: '',
    tags: ['雅思', '进阶'], isPublished: true, sortOrder: 4,
    cover: { background: '#f5e6d3', accent: '#a55c35', shortTitle: 'IELTS\nHIGH FREQ' },
  },
]

export const mockProgress: MockProgress[] = [
  {
    id: '9001', bookId: 'PEPGaoZhong_9', lastWordId: '1001', lastWordOrder: 0,
    learnedCount: 1, totalCount: 4, status: 'learning', lastStudiedAt: '2026-11-13T12:00:00Z',
  },
  {
    id: '9002', bookId: 'CET4_CORE', lastWordId: '2002', lastWordOrder: 1,
    learnedCount: 2, totalCount: 4, status: 'learning', lastStudiedAt: '2026-11-10T09:30:00Z',
  },
]

function word(
  id: string,
  bookId: string,
  wordRank: number,
  headWord: string,
  pos: string,
  tranCn: string,
  tranOther: string,
  sentence: string,
  sentenceCn: string,
): MockWord {
  return {
    id, bookId, wordRank, headWord,
    content: {
      word: {
        wordId: `${bookId}_${wordRank}`,
        wordHead: headWord,
        content: {
          trans: [{ pos, descCn: '中释', tranCn, descOther: '英释', tranOther }],
          sentence: { desc: '例句', sentences: [{ sContent: sentence, sCn: sentenceCn }] },
        },
      },
    },
  }
}

export const mockWords: MockWord[] = [
  word('1001', 'PEPGaoZhong_9', 20, 'luminous', 'adj.', '明亮的，发光的', 'shining in the dark or giving off light', 'The moon cast a luminous path across the sea.', '月光在海面上铺出一条明亮的路。'),
  word('1002', 'PEPGaoZhong_9', 21, 'gymnastics', 'n', '体操，体能训练', 'a sport involving physical exercises and movements that need skill, strength, and control, and that are often performed in competitions', 'a gymnastics display', '体操表演'),
  word('1003', 'PEPGaoZhong_9', 22, 'resilient', 'adj.', '有韧性的，能复原的', 'able to become strong or successful again after difficulties', 'She is resilient enough to face the change.', '她足够坚韧，能够面对变化。'),
  word('1004', 'PEPGaoZhong_9', 23, 'perspective', 'n.', '观点；视角', 'a particular way of considering something', 'Try to see the issue from another perspective.', '试着从另一个角度看这个问题。'),
  word('2001', 'CET4_CORE', 1, 'essential', 'adj.', '必不可少的', 'completely necessary', 'Water is essential for life.', '水是生命所必需的。'),
  word('2002', 'CET4_CORE', 2, 'maintain', 'v.', '维持；保养', 'to make something continue at the same level', 'It is important to maintain a healthy balance.', '保持健康的平衡很重要。'),
  word('2003', 'CET4_CORE', 3, 'significant', 'adj.', '重要的；显著的', 'large or important enough to have an effect', 'The project made significant progress.', '这个项目取得了显著进展。'),
  word('2004', 'CET4_CORE', 4, 'approach', 'n.', '方法；途径', 'a way of dealing with a situation', 'We need a different approach to the problem.', '我们需要用不同的方法处理这个问题。'),
  word('3001', 'JUNIOR_BASIC', 1, 'journey', 'n.', '旅行；行程', 'an act of travelling from one place to another', 'The journey took three hours.', '这段旅程花了三个小时。'),
  word('3002', 'JUNIOR_BASIC', 2, 'wonderful', 'adj.', '精彩的；极好的', 'extremely good', 'We had a wonderful time together.', '我们一起度过了美好的时光。'),
  word('3003', 'JUNIOR_BASIC', 3, 'practice', 'v.', '练习', 'to do an activity regularly in order to improve', 'Practice speaking English every day.', '每天练习说英语。'),
  word('3004', 'JUNIOR_BASIC', 4, 'careful', 'adj.', '小心的；仔细的', 'giving attention to avoid mistakes', 'Be careful when you cross the road.', '过马路时要小心。'),
  word('4001', 'IELTS_HIGH_FREQ', 1, 'sustainable', 'adj.', '可持续的', 'able to continue over a period of time', 'Cities need sustainable transport systems.', '城市需要可持续的交通系统。'),
  word('4002', 'IELTS_HIGH_FREQ', 2, 'diverse', 'adj.', '多种多样的', 'including many different types', 'The city has a diverse population.', '这座城市拥有多元化的人口。'),
  word('4003', 'IELTS_HIGH_FREQ', 3, 'innovation', 'n.', '创新', 'a new idea or method', 'Innovation drives economic growth.', '创新推动经济增长。'),
  word('4004', 'IELTS_HIGH_FREQ', 4, 'inevitable', 'adj.', '不可避免的', 'certain to happen and unable to be avoided', 'Some change is inevitable.', '有些变化是不可避免的。'),
]

export function getMockBook(bookId: string) {
  return mockBooks.find((book) => book.bookId === bookId) ?? null
}

export function getMockWords(bookId: string) {
  return mockWords.filter((item) => item.bookId === bookId).sort((a, b) => a.wordRank - b.wordRank)
}

export function getMockWord(id: string) {
  return mockWords.find((item) => item.id === id) ?? null
}

export function getMockProgress(bookId: string) {
  return mockProgress.find((item) => item.bookId === bookId) ?? null
}

export function progressPercent(progress: Pick<MockProgress, 'learnedCount' | 'totalCount'>) {
  if (!progress.totalCount) return 0
  return Math.min(100, Math.round((progress.learnedCount / progress.totalCount) * 100))
}
