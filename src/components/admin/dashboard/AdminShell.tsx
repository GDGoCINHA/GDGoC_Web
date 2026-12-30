'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import AdminHeader from '@/components/admin/dashboard/AdminHeader'
import AdminNav from '@/components/admin/dashboard/AdminNav'
import { ADMIN_BARE_PATHS } from '@/constant/navigation/adminNav'
import { isPathWithin } from '@/utils/navigation'

/** 대시보드 화면 공통 틀. `dashboard/layout.tsx` 가 한 번 그리므로 화면에서 헤더나 탭을 붙이지 않는다. */
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (ADMIN_BARE_PATHS.some((path) => isPathWithin(pathname, path))) return children

  return (
    <>
      <AdminHeader />
      <AdminNav pathname={pathname} />
      {children}
    </>
  )
}
