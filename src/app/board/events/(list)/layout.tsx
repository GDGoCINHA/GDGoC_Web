import type { ReactNode } from 'react'

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '행사',
  description:
    'GDGoC INHA가 여는 세미나, 해커톤, 네트워킹 등 인하대학교 개발자 행사 소식과 신청 안내를 확인하세요.',
  path: '/board/events/'
})

export default function EventListLayout({ children }: { children: ReactNode }) {
  return children
}
