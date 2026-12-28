import Link from 'next/link'
import type { ReactNode } from 'react'

export interface BoardPageHeaderProps {
  title: string
  description?: string
  /** 서버가 준 전체 글 수. 아직 못 받았으면 줄 자체를 그리지 않는다. */
  totalCount?: number
  children?: ReactNode
}

export function BoardPageHeader({
  title,
  totalCount,
  description,
  children
}: BoardPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[clamp(30px,4vw,48px)] font-semibold leading-tight tracking-[-0.045em]">
          {title}
        </h1>
        {description && <p className="mt-3 break-keep text-base text-gray-700">{description}</p>}
        {typeof totalCount === 'number' && (
          <p className="mt-2 text-sm text-gray-700">전체 {totalCount}개의 글</p>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  )
}

export interface BoardFormHeaderProps {
  /** 취소·뒤로 갈 목록 경로. */
  backHref: string
  title: string
}

/** 글 작성·수정 화면의 머리. 목록 화면의 `BoardPageHeader` 보다 한 단 작다. */
export function BoardFormHeader({ backHref, title }: BoardFormHeaderProps) {
  return (
    <div>
      <Link
        href={backHref}
        className="inline-flex min-h-10 items-center text-sm text-gray-700 transition-colors hover:text-dusk-ink-100"
      >
        ← 목록으로
      </Link>
      <h1 className="mt-6 break-keep text-[clamp(25px,3vw,36px)] font-semibold leading-[1.3] tracking-[-0.03em]">
        {title}
      </h1>
    </div>
  )
}
