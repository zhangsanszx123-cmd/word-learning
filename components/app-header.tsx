import Link from 'next/link'
import { UserRound } from 'lucide-react'
import BrandMark from '@/components/brand-mark'

export default function AppHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <header className="flex items-center justify-between px-5 pb-2 pt-5">
      <Link href="/" aria-label="WordFlow 首页" className="rounded-xl"><BrandMark /></Link>
      {loggedIn && (
        <Link href="/me" aria-label="查看我的学习空间" className="grid h-11 w-11 place-items-center rounded-full border border-border bg-card text-[#14213d] transition hover:bg-muted">
          <UserRound className="h-5 w-5" aria-hidden="true" />
        </Link>
      )}
    </header>
  )
}
