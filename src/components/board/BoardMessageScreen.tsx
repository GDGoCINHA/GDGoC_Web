import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

export interface BoardMessageScreenProps {
  message: string
  tone?: 'muted' | 'error'
  /** 문구 아래에 둘 것. 목록으로 돌아가는 링크 등. */
  children?: ReactNode
}

/** 본문 대신 문구 한 줄만 보여주는 화면. */
export function BoardMessageScreen({ message, tone = 'muted', children }: BoardMessageScreenProps) {
  return (
    <main className="min-h-screen px-6 py-16 text-center">
      <p className={cn('text-base', tone === 'error' ? 'text-signal-err' : 'text-dusk-ink-600')}>
        {message}
      </p>
      {children}
    </main>
  )
}

export function BoardLoading() {
  return <p className="py-16 text-center text-[15px] text-dusk-ink-800">불러오는 중...</p>
}
