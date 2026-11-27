import { NextRequest, NextResponse } from 'next/server'
import { getYoudaoVoiceUrl, type YoudaoVoiceType } from '@/lib/pronunciation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const word = request.nextUrl.searchParams.get('word')?.trim() ?? ''
  const rawType = request.nextUrl.searchParams.get('type')
  const type: YoudaoVoiceType | null = rawType === '1' ? 1 : rawType === '2' ? 2 : null

  if (!/^[A-Za-z][A-Za-z' -]{0,79}$/.test(word) || !type) {
    return NextResponse.json({ error: 'Invalid word or pronunciation type.' }, { status: 400 })
  }

  try {
    const upstream = await fetch(getYoudaoVoiceUrl(word, type), {
      headers: { Accept: 'audio/mpeg' },
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })

    if (!upstream.ok) {
      return NextResponse.json({ error: 'Pronunciation provider returned an error.' }, { status: 502 })
    }

    const contentType = upstream.headers.get('content-type') ?? ''
    if (!contentType.toLowerCase().startsWith('audio/')) {
      return NextResponse.json({ error: 'Pronunciation provider returned an invalid audio response.' }, { status: 502 })
    }

    return new NextResponse(upstream.body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Pronunciation provider is unavailable.' }, { status: 502 })
  }
}
