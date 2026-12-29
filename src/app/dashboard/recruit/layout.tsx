import type { ReactNode } from 'react'

import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import DuskShell from '@/components/ui/dusk/DuskShell'

/** 저장하면 바로 지원 화면이 바뀐다. 서버도 LEAD 로 막는다. */
export default function RecruitAdminLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard requiredRole="LEAD" nextOverride="/dashboard/recruit">
      <DuskShell>{children}</DuskShell>
    </ApiCodeGuard>
  )
}
