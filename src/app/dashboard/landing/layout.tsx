import type { ReactNode } from 'react'

import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import DuskShell from '@/components/ui/dusk/DuskShell'

/** 공개 첫 화면을 바꾸는 화면이라 게시판 글쓰기(CORE)보다 좁게 잡는다. 서버도 LEAD 로 막는다. */
export default function LandingAdminLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard requiredRole="LEAD" nextOverride="/dashboard/landing">
      <DuskShell>{children}</DuskShell>
    </ApiCodeGuard>
  )
}
