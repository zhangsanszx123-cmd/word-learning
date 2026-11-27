'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { MockBook } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export default function BookCover({ book, className, compact = false }: { book: MockBook; className?: string; compact?: boolean }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = !!book.coverUrl && failedUrl !== book.coverUrl
  return (
    <div className={cn('relative flex aspect-[4/5] shrink-0 overflow-hidden rounded-xl p-3 text-white', compact ? 'w-[76px]' : 'w-full', className)} style={{ background: book.cover.background }} aria-label={showImage ? undefined : `${book.title}封面`} role={showImage ? undefined : 'img'}>
      {showImage ? (
        <Image
          key={book.coverUrl}
          src={book.coverUrl}
          alt={`${book.title}封面`}
          fill
          unoptimized
          sizes={compact ? '76px' : '(max-width: 480px) 45vw, 220px'}
          className="object-cover"
          onError={() => setFailedUrl(book.coverUrl)}
        />
      ) : (
        <>
          <span className="relative z-10 whitespace-pre-line text-[13px] font-bold leading-tight tracking-[-0.02em]" style={{ color: book.cover.background === '#14213d' ? 'white' : book.cover.accent }}>{book.cover.shortTitle}</span>
          <span className="absolute -bottom-5 -right-5 h-20 w-20 rounded-full border-[14px] opacity-80" style={{ borderColor: book.cover.accent }} aria-hidden="true" />
          <span className="absolute bottom-3 left-3 h-1 w-8 rounded-full" style={{ background: book.cover.accent }} aria-hidden="true" />
        </>
      )}
    </div>
  )
}
