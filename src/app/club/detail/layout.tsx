import type { ReactNode } from 'react'

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '소모임 소개',
  description: 'GDGoC INHA 소모임이 무엇을 하는지, 지금 참여할 수 있는지 확인하세요.'
})

export default function ClubDetailLayout({ children }: { children: ReactNode }) {
  return children
}
