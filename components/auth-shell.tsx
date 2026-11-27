import Link from 'next/link'
import BrandMark from './brand-mark'

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-[#f7f6f2] lg:grid lg:grid-cols-[minmax(430px,1.05fr)_minmax(520px,.95fr)]">
      <section className="relative hidden min-h-dvh overflow-hidden bg-[#14213d] px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <BrandMark />
        <div className="relative z-10 my-auto max-w-[590px] pb-16">
          <p className="mb-7 flex items-center gap-3 text-sm font-medium text-[#bdc9e5]">
            <span className="h-px w-9 bg-[#ff6b57]" />每天 15 分钟，记得更久
          </p>
          <h1 className="max-w-[570px] text-[clamp(3.2rem,5vw,5.7rem)] font-bold leading-[1.02] tracking-[-0.065em]">
            不只是背过，<span className="text-[#ff8a78]">而是真正记住。</span>
          </h1>
          <p className="mt-7 max-w-[460px] text-lg leading-8 text-[#bdc9e5]">
            WordFlow 根据你的记忆节奏安排复习，把每一次学习，变成长期记忆的一部分。
          </p>
          <div className="relative mt-12 h-52 max-w-[520px]" aria-hidden="true">
            <div className="absolute left-2 top-8 w-[265px] -rotate-3 rounded-2xl bg-white p-6 text-[#14213d] shadow-[0_22px_50px_rgba(3,10,28,.28)]">
              <div className="mb-7 flex items-center justify-between text-xs font-semibold text-[#788299]">
                <span>今日单词</span><span className="rounded-full bg-[#edf7f1] px-3 py-1 text-[#16794a]">已掌握</span>
              </div>
              <p className="text-[2.1rem] font-bold leading-none tracking-[-0.04em]">luminous</p>
              <p className="mt-3 text-sm text-[#68738a]">/ˈluːmɪnəs/ &nbsp; 明亮的，发光的</p>
            </div>
            <div className="absolute left-[225px] top-24 w-[235px] rotate-6 rounded-2xl border border-white/10 bg-[#243457] p-5 shadow-[0_24px_45px_rgba(3,10,28,.25)]">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ff6b57] text-sm font-bold">84%</span>
                <div><p className="font-semibold">记忆稳定度</p><p className="mt-1 text-xs text-[#bdc9e5]">比昨天更进一步</p></div>
              </div>
            </div>
          </div>
        </div>
        <p className="relative z-10 text-sm text-[#7f8baa]">让学习顺着记忆发生。</p>
        <div className="absolute -bottom-28 -right-24 size-[420px] rounded-full border border-white/[0.06]" />
        <div className="absolute -bottom-12 -right-8 size-[260px] rounded-full border border-[#ff6b57]/20" />
      </section>

      <section className="flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/" className="rounded-xl text-[#14213d]" aria-label="返回 WordFlow 首页"><BrandMark /></Link>
        </div>
        <div className="mx-auto flex w-full max-w-[460px] flex-1 items-center py-10 sm:py-16">{children}</div>
        <p className="text-center text-xs leading-5 text-[#8991a2]">登录即表示你同意我们仅将账号信息用于学习记录与登录验证。</p>
      </section>
    </main>
  )
}
