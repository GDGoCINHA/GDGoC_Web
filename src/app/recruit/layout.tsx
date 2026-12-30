import { Suspense, type ReactNode } from 'react'

import { LandingContentProvider } from '@/components/landing/LandingContentProvider'
import Loader from '@/components/ui/common/Loader'
import { GdgSiteHeader } from '@/components/ui/design-system'
import DuskShell from '@/components/ui/dusk/DuskShell'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '지원하기',
  description:
    '인하대학교 Google 개발자 동아리 GDGoC INHA의 부원과 운영진 모집 일정을 확인하고 지원하세요. 비개발자도 지원할 수 있습니다.',
  path: '/recruit/'
})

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
