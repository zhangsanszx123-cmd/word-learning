'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { loginAction, registerAction, type AuthActionState } from '@/app/actions/auth'

const initialState: AuthActionState = {}

function EyeIcon({ crossed }: { crossed: boolean }) {
  return crossed ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.3A10.8 10.8 0 0 1 12 4c5 0 8.5 4.1 9.5 6.1a4.2 4.2 0 0 1 0 3.8 14 14 0 0 1-2 2.9M6.2 6.2A13.2 13.2 0 0 0 2.5 10a4.2 4.2 0 0 0 0 3.8C3.5 15.9 7 20 12 20c1.4 0 2.7-.3 3.8-.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><path d="M2.5 10.1a4.2 4.2 0 0 0 0 3.8C3.5 15.9 7 20 12 20s8.5-4.1 9.5-6.1a4.2 4.2 0 0 0 0-3.8C20.5 8.1 17 4 12 4s-8.5 4.1-9.5 6.1Z" /><circle cx="12" cy="12" r="3" /></svg>
  )
}

type FieldProps = {
  id: string; label: string; type?: string; autoComplete: string; defaultValue?: string
  placeholder?: string; minLength?: number; hint?: string
}

function Field({ id, label, type = 'text', autoComplete, defaultValue, placeholder, minLength, hint }: FieldProps) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-[#243457]">{label}</label>
        {hint && <span className="text-xs text-[#7b8497]">{hint}</span>}
      </div>
      <div className="relative">
        <input
          id={id} name={id} type={isPassword && visible ? 'text' : type} autoComplete={autoComplete}
          defaultValue={defaultValue} placeholder={placeholder} required minLength={minLength}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="h-[52px] w-full rounded-xl border border-[#cfd5df] bg-white px-4 text-[16px] text-[#14213d] shadow-[0_1px_0_rgba(20,33,61,.03)] transition placeholder:text-[#a0a7b5] hover:border-[#aab3c2] focus:border-[#243457] focus:outline-none focus:ring-4 focus:ring-[#243457]/10"
        />
        {isPassword && (
          <button type="button" onClick={() => setVisible((value) => !value)}
            className="absolute right-1 top-1 grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-[#68738a] transition hover:bg-[#f0f1f3] hover:text-[#14213d]"
            aria-label={visible ? '隐藏密码' : '显示密码'} aria-pressed={visible}>
            <EyeIcon crossed={visible} />
          </button>
        )}
      </div>
      {hint && <span id={`${id}-hint`} className="sr-only">{hint}</span>}
    </div>
  )
}

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login'
  const action = isLogin ? loginAction : registerAction
  const [state, formAction, pending] = useActionState(action, initialState)

  return (
    <div className="w-full">
      <p className="mb-3 text-sm font-semibold text-[#d94736]">{isLogin ? '欢迎回来' : '开始你的词汇之旅'}</p>
      <h2 className="text-[2.35rem] font-bold leading-tight tracking-[-0.045em] text-[#14213d] sm:text-[2.7rem]">
        {isLogin ? '继续今天的学习' : '创建你的学习账号'}
      </h2>
      <p className="mt-3 text-base leading-7 text-[#68738a]">
        {isLogin ? '登录后，你的学习进度会接着上次继续。' : '只需一分钟，WordFlow 会从你的节奏开始了解你。'}
      </p>

      <form action={formAction} className="mt-9 space-y-5">
        {!isLogin && <Field id="name" label="昵称" autoComplete="name" defaultValue={state.fields?.name} placeholder="怎么称呼你？" minLength={2} />}
        <Field id="email" label="邮箱" type="email" autoComplete="email" defaultValue={state.fields?.email} placeholder="name@example.com" />
        <Field id="password" label="密码" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} minLength={isLogin ? undefined : 8} hint={isLogin ? undefined : '至少 8 位，含字母和数字'} />
        {!isLogin && <Field id="confirmPassword" label="确认密码" type="password" autoComplete="new-password" minLength={8} />}

        {state.error && (
          <div role="alert" aria-live="polite" className="flex gap-3 rounded-xl border border-[#efc5c0] bg-[#fff1ef] px-4 py-3 text-sm leading-6 text-[#982f24]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 fill-none stroke-current" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16.5h.01" strokeLinecap="round" /></svg>
            <span>{state.error}</span>
          </div>
        )}

        <button type="submit" disabled={pending}
          className="flex h-[54px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#14213d] px-5 font-semibold text-white shadow-[0_5px_0_#091229] transition hover:-translate-y-0.5 hover:bg-[#1c2c50] hover:shadow-[0_7px_0_#091229] active:translate-y-1 active:shadow-[0_1px_0_#091229] disabled:cursor-wait disabled:translate-y-0 disabled:opacity-70 disabled:shadow-[0_3px_0_#091229]">
          {pending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
          {pending ? (isLogin ? '正在登录…' : '正在创建…') : (isLogin ? '登录并继续学习' : '创建账号')}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-[#68738a]">
        {isLogin ? '还没有账号？' : '已经有账号了？'}{' '}
        <Link href={isLogin ? '/register' : '/login'} className="inline-flex min-h-11 items-center rounded-md font-semibold text-[#d94736] underline decoration-[#d94736]/30 underline-offset-4 transition hover:decoration-[#d94736]">
          {isLogin ? '免费注册' : '直接登录'}
        </Link>
      </p>
    </div>
  )
}
