import type { ReactNode } from 'react'

import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import { CORE_APPLICATION_MIN_ROLE } from '@/utils/auth/role'

export default function DashboardCoreApplicationLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard
      requiredRole={CORE_APPLICATION_MIN_ROLE}
      nextOverride="/dashboard/core/application"
    >
      {children}
    </ApiCodeGuard>
  )
}
