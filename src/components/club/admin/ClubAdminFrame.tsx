'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { ADMIN_GHOST_BUTTON } from '@/components/admin/dashboard/adminStyles'

/** 운영진 소모임 화면의 공통 머리. 조회는 CORE 이상(`dashboard/layout.tsx` 가 막는다). */
export function ClubAdminFrame({
  eyebrow,
  title,
  aside,
  children
}: {
  eyebrow: string
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-admin-base pb-12 font-pretendard text-admin-ink">
      <section className="mx-auto w-full max-w-[1240px] px-[clamp(20px,4vw,40px)] pt-[clamp(20px,2.5vw,32px)]">
        <p data-admin-reveal className="text-[12px] uppercase tracking-[0.14em] text-admin-ink-dim">
          {eyebrow}
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-[clamp(22px,2.4vw,30px)] font-semibold leading-[1.2] tracking-[-0.03em]">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {aside}
            <Link href="/club/" className={ADMIN_GHOST_BUTTON}>
              소모임 화면 보기
            </Link>
          </div>
        </div>
      </section>
      <div className="mx-auto w-full max-w-[1240px] px-[clamp(20px,4vw,40px)] pt-6">{children}</div>
    </div>
  )
}
