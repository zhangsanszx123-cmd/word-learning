'use client';

import { usePathname } from 'next/navigation';

export function RouteArea({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const area = pathname === '/admin' || pathname.startsWith('/admin/') ? 'admin' : 'study';
  const learning = /^\/books\/[^/]+\/learn\/?$/.test(pathname);
  return <div data-app-area={area} data-learning={learning ? 'true' : undefined}>{children}</div>;
}
