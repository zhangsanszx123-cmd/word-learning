'use client'

import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { YoudaoVoiceType } from '@/lib/pronunciation'
import { cn } from '@/lib/utils'

type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'error'

const voices: Array<{ type: YoudaoVoiceType; label: string; name: string }> = [
  { type: 1, label: '英音', name: '英式发音' },
  { type: 2, label: '美音', name: '美式发音' },
]

export default function WordPronunciation({ word, className }: { word: string; className?: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [activeType, setActiveType] = useState<YoudaoVoiceType | null>(null)
  const [status, setStatus] = useState<PlaybackStatus>('idle')

  useEffect(() => {
    return () => {
      const audio = audioRef.current
      if (!audio) return
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }
  }, [word])

  function play(type: YoudaoVoiceType) {
    const targetWord = word.trim()
    if (!targetWord) return

    const previous = audioRef.current
    if (previous) {
      previous.pause()
      previous.removeAttribute('src')
      previous.load()
    }

    const audio = new Audio(`/api/pronunciation?word=${encodeURIComponent(targetWord)}&type=${type}`)
    audio.preload = 'auto'
    audioRef.current = audio
    setActiveType(type)
    setStatus('loading')

    audio.onplaying = () => {
      if (audioRef.current === audio) setStatus('playing')
    }
    audio.onended = () => {
      if (audioRef.current === audio) {
        setStatus('idle')
        setActiveType(null)
      }
    }
    audio.onerror = () => {
      if (audioRef.current === audio) setStatus('error')
    }

    void audio.play().catch(() => {
      if (audioRef.current === audio) setStatus('error')
    })
  }

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="flex flex-wrap items-center justify-center gap-3" role="group" aria-label={`${word} 发音`}>
        {voices.map((voice) => {
          const active = activeType === voice.type
          const loading = active && status === 'loading'
          const playing = active && status === 'playing'
          return (
            <Button
              key={voice.type}
              type="button"
              variant="outline"
              onClick={() => play(voice.type)}
              disabled={loading}
              aria-label={`播放 ${word} 的${voice.name}`}
              aria-pressed={playing}
              className={cn(
                'min-w-[104px] rounded-full bg-white px-4 text-[#243457]',
                active && status !== 'error' && 'border-[#ff806e] bg-[#fff5f2] text-[#b93d2e]',
              )}
            >
              {loading ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              {voice.label}
            </Button>
          )
        })}
      </div>
      <p className={status === 'error' ? 'mt-2 text-xs text-destructive' : 'sr-only'} role="status" aria-live="polite">
        {status === 'error' ? '发音播放失败，请检查网络后重试。' : ''}
      </p>
    </div>
  )
}
