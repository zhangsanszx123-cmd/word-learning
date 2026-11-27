export function PageLoading({ label = "正在加载…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="w-full p-6 md:p-10">
      <p className="mb-6 text-sm text-slate-500">{label}</p>
      <div aria-hidden="true" className="space-y-4">
        <div className="h-7 w-40 rounded-md bg-slate-100" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-28 rounded-xl border border-slate-100 bg-slate-50"
            />
          ))}
        </div>
        <div className="h-60 rounded-xl border border-slate-100 bg-slate-50" />
      </div>
    </div>
  );
}
