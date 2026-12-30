import { type ReactNode } from 'react'

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '부원 모집',
  description:
    '인하대학교 Google 개발자 동아리 GDGoC INHA의 부원을 모집합니다. 비개발자도 지원할 수 있습니다.',
  path: '/recruit/member/'
})

export default function RecruitMemberLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
