import type { ReactNode } from 'react'

import AdminShell from '@/components/admin/dashboard/AdminShell'
import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import { NO_INDEX } from '@/lib/seo'
import { DASHBOARD_MIN_ROLE } from '@/utils/auth/role'

export const metadata = { title: '운영', ...NO_INDEX }

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard requiredRole={DASHBOARD_MIN_ROLE} nextOverride="/dashboard">
      <AdminShell>{children}</AdminShell>
    </ApiCodeGuard>
  )
}
