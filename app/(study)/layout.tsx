import { Suspense } from 'react';
export default function StudyLayout({children}:{children:React.ReactNode}){return <div className="study-app"><Suspense fallback={<div className="h5-shell min-h-screen" />}>{children}</Suspense></div>}
