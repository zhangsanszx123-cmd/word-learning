import type { Metadata, Viewport } from 'next'
import { Noto_Sans_SC } from 'next/font/google'
import './globals.css'
import { RouteArea } from '@/components/route-area'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  title: {
    default: 'WordFlow · 让单词真正留下来',
    template: '%s · WordFlow',
  },
  description: '用科学的记忆节奏，建立属于你的英语词汇库。',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f7f6f2',
}

const notoSans = Noto_Sans_SC({
  variable: '--font-learning',
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={notoSans.variable}><RouteArea>{children}</RouteArea></body>
    </html>
  )
}
