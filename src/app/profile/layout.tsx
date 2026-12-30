import type { ReactNode } from 'react'

import ApiCodeGuard from '@/components/auth/ApiCodeGuard'
import DuskShell from '@/components/ui/dusk/DuskShell'
import { NO_INDEX } from '@/lib/seo'

export const metadata = { title: '내 정보', ...NO_INDEX }

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <ApiCodeGuard requiredRole="GUEST" nextOverride="/profile">
      <DuskShell>{children}</DuskShell>
    </ApiCodeGuard>
  )
}
