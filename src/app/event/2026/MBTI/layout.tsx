import type { ReactNode } from 'react'

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '개발자 MBTI 테스트',
  description: '나는 어떤 유형의 팀원일까? GDGoC INHA가 만든 개발 협업 성향 테스트입니다.',
  path: '/event/2026/MBTI/'
})

export default function MbtiLayout({ children }: { children: ReactNode }) {
  return children
}
