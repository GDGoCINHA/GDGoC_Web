'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import {
  dismissToast,
  readServerToasts,
  readToasts,
  subscribeToasts,
  toastDuration,
  type ToastItem
} from '@/lib/toast'

const TONE = {
  success: { Icon: CircleCheck, color: 'text-signal-ok' },
  error: { Icon: CircleAlert, color: 'text-signal-err' },
  info: { Icon: Info, color: 'text-tag-info' }
} as const

const ToastCard = ({ item }: { item: ToastItem }) => {
  const [paused, setPaused] = useState(false)
  const { Icon, color } = TONE[item.tone]

  // 읽는 중(포인터·포커스가 올라간 동안)에는 닫지 않는다.
  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => dismissToast(item.id), toastDuration(item.tone))
    return () => window.clearTimeout(timer)
  }, [item, paused])

  return (
    <div
      role={item.tone === 'error' ? 'alert' : 'status'}
      data-toast={item.tone}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="toast-enter pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-dusk-line-dashed bg-dusk-field py-3 pl-4 pr-2 font-pretendard text-[14px] leading-6 text-dusk-ink-100 shadow-admin-lift"
    >
      <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${color}`} />
      <p className="min-w-0 flex-1 whitespace-pre-line break-words">{item.message}</p>
      <button
        type="button"
        aria-label="안내 닫기"
        onClick={() => dismissToast(item.id)}
        className="-my-1 flex size-8 shrink-0 items-center justify-center rounded-full text-dusk-ink-700 hover:text-dusk-ink-100"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  )
}

/** 루트 레이아웃에 하나만 둔다. 안내를 띄울 때는 `@/lib/toast` 의 `toast` 를 부른다. */
export const ToastViewport = () => {
  const items = useSyncExternalStore(subscribeToasts, readToasts, readServerToasts)

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+16px)] z-[100] mx-auto flex w-full max-w-[440px] flex-col gap-2 px-4">
      {items.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
    </div>
  )
}
