'use client'

import { LogOut } from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

export default function LogoutButton() {
  return (
    <>
      <form id="logout-form" action={logoutAction} />
      <AlertDialog>
        <AlertDialogTrigger asChild><Button variant="outline" className="w-full text-destructive"><LogOut aria-hidden="true" />退出登录</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>确定退出登录？</AlertDialogTitle><AlertDialogDescription>退出后学习进度仍会保留，下次登录可以继续学习。</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction asChild><button type="submit" form="logout-form" className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90">退出登录</button></AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
