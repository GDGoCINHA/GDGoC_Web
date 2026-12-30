import { Suspense, type ReactNode } from 'react'

import { LandingContentProvider } from '@/components/landing/LandingContentProvider'
import Loader from '@/components/ui/common/Loader'
import { GdgSiteHeader } from '@/components/ui/design-system'
import DuskShell from '@/components/ui/dusk/DuskShell'

export const metadata = {
  title: 'Recruit',
  description: 'Recruitment management and participation platform'
}

/**
 * Suspense 는 지우면 안 된다. 아래 페이지들이 `useSearchParams()` 를 쓰는데
 * 정적 내보내기에서는 경계가 없으면 빌드가 막힌다.
 */
export default function RecruitLayout({ children }: { children: ReactNode }) {
  return (
    <DuskShell>
      <GdgSiteHeader />
      <LandingContentProvider>
        <Suspense fallback={<Loader />}>{children}</Suspense>
      </LandingContentProvider>
    </DuskShell>
  )
}
