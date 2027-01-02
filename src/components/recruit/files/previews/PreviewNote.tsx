import type { ReactNode } from 'react'

/** 미리보기가 원본과 다를 수 있음을 알리는 한 줄. */
export function PreviewNote({ children }: { children: ReactNode }) {
  return <p className="mb-3 break-keep text-[13px] leading-[1.6] text-dusk-ink-700">{children}</p>
}
