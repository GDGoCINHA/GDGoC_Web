import type { ReactNode } from 'react'

import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import { CORE_APPLICATION_MIN_ROLE } from '@/utils/auth/role'

export default function DashboardCoreApplicationsLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard
      requiredRole={CORE_APPLICATION_MIN_ROLE}
      nextOverride="/dashboard/core-applications"
    >
      {children}
    </ApiCodeGuard>
  )
}
