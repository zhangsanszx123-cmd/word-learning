'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '首页', icon: BookOpen },
  { href: '/me', label: '我的', icon: UserRound },
]

export default function BottomTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="主要导航" className="safe-bottom fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-white/95 backdrop-blur-lg">
      <div className="grid h-[64px] grid-cols-2">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link key={href} href={href} aria-current={active ? 'page' : undefined}
              className={cn('relative flex min-h-11 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground', active && 'font-semibold text-[#14213d]')}>
              {active && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-[#ff6b57]" aria-hidden="true" />}
              <Icon className={cn('h-5 w-5', active && 'fill-[#fff0ed] stroke-[2.4]')} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
