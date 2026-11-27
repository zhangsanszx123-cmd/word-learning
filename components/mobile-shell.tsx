import { cn } from '@/lib/utils'

export default function MobileShell({ children, withTabs = false, className }: { children: React.ReactNode; withTabs?: boolean; className?: string }) {
  return <main className={cn('h5-shell', withTabs && 'safe-tab-padding', className)}>{children}</main>
}
