import type { ReactNode } from 'react'

/** 미리보기 자리 가운데에 놓는 안내. */
export function PreviewNotice({ role, children }: { role?: 'alert'; children: ReactNode }) {
  return (
    <div
      role={role}
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 break-keep text-center text-[14px] leading-[1.6] text-dusk-ink-600"
    >
      {children}
    </div>
  )
}

/** 파일을 받는 동안과, 받은 파일을 그릴 준비를 하는 동안 모두 쓴다. */
export function PreviewLoading() {
  return <PreviewNotice>불러오는 중…</PreviewNotice>
}
