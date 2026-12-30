import type { ReactNode } from 'react'

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '소모임',
  description:
    'GDGoC INHA의 스터디, 취미, 취업 소모임을 둘러보세요. 관심사가 같은 인하대학교 학생들과 함께합니다.',
  path: '/club/'
})

export default function ClubListLayout({ children }: { children: ReactNode }) {
  return children
}
