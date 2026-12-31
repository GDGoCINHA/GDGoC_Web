import type { ReactNode } from 'react'

import AdminShell from '@/components/admin/dashboard/AdminShell'
import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import DuskShell from '@/components/ui/dusk/DuskShell'
import { NO_INDEX } from '@/lib/seo'
import { DASHBOARD_MIN_ROLE } from '@/utils/auth/role'

export const metadata = { title: '운영', ...NO_INDEX }

/** 운영 페이지의 권한과 바탕을 정한다. 화면마다 배경을 따로 깔지 않는다. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard requiredRole={DASHBOARD_MIN_ROLE} nextOverride="/dashboard">
      <DuskShell>
        <AdminShell>{children}</AdminShell>
      </DuskShell>
    </ApiCodeGuard>
  )
}
