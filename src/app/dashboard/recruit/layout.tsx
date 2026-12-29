import type { ReactNode } from 'react'

import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import { GdgSiteHeader } from '@/components/ui/design-system'
import DuskShell from '@/components/ui/dusk/DuskShell'

const ADMIN_MENUS = [
  { label: 'Core 지원서', url: '/dashboard/core/application/' },
  { label: 'Members', url: '/dashboard/members/' },
  { label: '온보딩 관리', url: '/dashboard/landing/' }
]

/** 저장하면 바로 지원 화면이 바뀐다. 서버도 LEAD 로 막는다. */
export default function RecruitAdminLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard requiredRole="LEAD" nextOverride="/dashboard/recruit">
      <DuskShell>
        <GdgSiteHeader menus={ADMIN_MENUS} actionMenu={{ label: '대시보드', url: '/dashboard/' }} />
        {children}
      </DuskShell>
    </ApiCodeGuard>
  )
}
