'use client'

import { useActionState, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { loginAction, registerAction, type AuthActionState } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const initialState: AuthActionState = {}

function PasswordField({ id, label, autoComplete, hint }: { id: string; label: string; autoComplete: string; hint?: string }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3"><Label htmlFor={id}>{label}</Label>{hint && <span className="text-xs text-muted-foreground">{hint}</span>}</div>
      <div className="relative">
        <Input id={id} name={id} type={visible ? 'text' : 'password'} autoComplete={autoComplete} minLength={autoComplete === 'new-password' ? 8 : undefined} required className="pr-12" />
        <button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? '隐藏密码' : '显示密码'} aria-pressed={visible} className="absolute right-0 top-0 grid h-12 w-12 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground">
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}

function PopupForm({ mode, redirectTo, email, setEmail, onSwitch }: { mode: 'login' | 'register'; redirectTo: string; email: string; setEmail: (value: string) => void; onSwitch: () => void }) {
  const isLogin = mode === 'login'
  const [state, formAction, pending] = useActionState(isLogin ? loginAction : registerAction, initialState)
  return (
    <form action={formAction} className="mt-7 space-y-5">
      <input type="hidden" name="redirectTo" value={redirectTo} />
      {!isLogin && (
        <div className="space-y-2"><Label htmlFor="popup-name">昵称</Label><Input id="popup-name" name="name" autoComplete="name" placeholder="怎么称呼你？" minLength={2} maxLength={40} required /></div>
      )}
      <div className="space-y-2">
        <Label htmlFor="popup-email">邮箱</Label>
        <Input id="popup-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </div>
      <PasswordField id="password" label="密码" autoComplete={isLogin ? 'current-password' : 'new-password'} hint={isLogin ? undefined : '至少 8 位，含字母和数字'} />
      {!isLogin && <PasswordField id="confirmPassword" label="确认密码" autoComplete="new-password" />}

      {state.error && (
        <div role="alert" className="rounded-xl border border-[#efc5c0] bg-[#fff1ef] px-4 py-3 text-sm leading-6 text-[#982f24]">{state.error}</div>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? (isLogin ? '正在登录…' : '正在创建…') : (isLogin ? '登录并继续' : '创建账号')}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? '还没有账号？' : '已经有账号？'}{' '}
        <button type="button" onClick={onSwitch} className="min-h-11 cursor-pointer rounded-md px-1 font-semibold text-[#c84333] underline decoration-[#c84333]/30 underline-offset-4 hover:decoration-[#c84333]">
          {isLogin ? '立即注册' : '直接登录'}
        </button>
      </p>
    </form>
  )
}

export default function AuthPopup({ mode, redirectTo }: { mode: 'login' | 'register'; redirectTo: string }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const switchMode = mode === 'login' ? 'register' : 'login'
  const target = `/me?auth=${switchMode}&redirect=${encodeURIComponent(redirectTo)}`
  return (
    <Dialog open onOpenChange={(open) => { if (!open) router.replace('/me') }}>
      <DialogContent>
        <DialogHeader>
          <p className="text-sm font-semibold text-[#d94736]">{mode === 'login' ? '欢迎回来' : '开始学习'}</p>
          <DialogTitle>{mode === 'login' ? '登录并继续学习' : '创建学习账号'}</DialogTitle>
          <DialogDescription>{mode === 'login' ? '登录后会回到你刚才选择的单词书。' : '注册成功后会自动登录，并继续刚才的学习。'}</DialogDescription>
        </DialogHeader>
        <PopupForm key={mode} mode={mode} redirectTo={redirectTo} email={email} setEmail={setEmail} onSwitch={() => router.replace(target)} />
      </DialogContent>
    </Dialog>
  )
}
