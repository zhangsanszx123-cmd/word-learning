import { Suspense } from 'react';
import type { Metadata } from 'next';
export const metadata:Metadata={title:{absolute:'词序 Lexi · 管理后台'}};
export default function AdminLayout({children}:{children:React.ReactNode}){return <div className="admin-app"><Suspense fallback={<div role="status" className="min-h-screen" />}>{children}</Suspense></div>}
