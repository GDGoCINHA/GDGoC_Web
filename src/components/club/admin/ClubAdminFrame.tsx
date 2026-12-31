'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_GHOST_BUTTON,
  ADMIN_PAGE,
  ADMIN_TITLE
} from '@/components/admin/dashboard/adminStyles'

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
    <div className={ADMIN_PAGE}>
      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          {eyebrow}
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>{title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            {aside}
            <Link href="/club/" className={ADMIN_GHOST_BUTTON}>
              소모임 화면 보기
            </Link>
          </div>
        </div>
      </section>
      <div className={`${ADMIN_CONTAINER} pt-6`}>{children}</div>
    </div>
  )
}
