export default function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3" aria-label="WordFlow">
      <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#ff6b57] shadow-[inset_0_-3px_0_rgba(127,30,24,.2)]">
        <svg aria-hidden="true" viewBox="0 0 32 32" className="h-7 w-7 fill-none stroke-white" strokeWidth="2.4">
          <path d="M6 8.5c4.1-.8 7.4.1 10 2.8 2.6-2.7 5.9-3.6 10-2.8v16c-4.1-.8-7.4.1-10 2.8-2.6-2.7-5.9-3.6-10-2.8z" strokeLinejoin="round" />
          <path d="M16 11.3v16" />
        </svg>
      </span>
      {!compact && <span className="text-xl font-bold tracking-[-0.035em] text-current">WordFlow</span>}
    </div>
  )
}
