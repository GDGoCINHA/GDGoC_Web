'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import AdminCategoryNav from '@/components/admin/dashboard/AdminCategoryNav'
import AdminHeader from '@/components/admin/dashboard/AdminHeader'
import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_PAGE,
  ADMIN_TITLE
} from '@/components/admin/dashboard/adminStyles'
import { useAuth } from '@/hooks/useAuth'
import type { UserRoleValue } from '@/types/profile'
import { hasAtLeast } from '@/utils/auth/role'
import { cn } from '@/utils/cn'

const HEADER_LINKS = [
  { label: '← 대시보드', href: '/dashboard' },
  { label: '온보딩 화면', href: '/' }
]

const SIBLING_SCREENS = [
  { label: 'Users', href: '/dashboard/users' },
  { label: 'Members', href: '/dashboard/members' },
  { label: 'Core 출석', href: '/dashboard/core/attendance' }
]

const TABS: {
  key: 'roster' | 'transition'
  label: string
  href: string
  minRole: UserRoleValue
}[] = [
  { key: 'roster', label: '지난 학기 명단', href: '/dashboard/semesters/', minRole: 'CORE' },
  {
    key: 'transition',
    label: '학기 전환',
    href: '/dashboard/semesters/transition/',
    minRole: 'ORGANIZER'
  }
]

/** 학기 관리 화면의 공통 껍데기. 권한이 없는 탭은 숨긴다. */
export default function SemesterFrame({
  current,
  currentLabel,
  children
}: {
  current: 'roster' | 'transition'
  currentLabel?: string
  children: ReactNode
}) {
  const { user } = useAuth()

  return (
    <main className={ADMIN_PAGE}>
      <AdminHeader links={HEADER_LINKS} />
      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p className={ADMIN_CAPTION}>Semesters</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>학기 관리</h1>
          {currentLabel ? (
            <span className="text-[14px] text-admin-ink-soft">현재 학기 {currentLabel}</span>
          ) : null}
        </div>
        <AdminCategoryNav category="멤버 · 지원" current="학기 관리" siblings={SIBLING_SCREENS} />
        <nav aria-label="학기 관리" className="mt-5 flex gap-6 border-b border-admin-line-soft">
          {TABS.filter((tab) => hasAtLeast(user?.userRole, tab.minRole)).map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={tab.key === current ? 'page' : undefined}
              className={cn(
                '-mb-px border-b-2 pb-2.5 text-[15px] transition-colors',
                tab.key === current
                  ? 'border-admin-accent font-semibold text-admin-ink'
                  : 'border-transparent text-admin-ink-muted hover:text-admin-ink'
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </section>
      {children}
    </main>
  )
}
