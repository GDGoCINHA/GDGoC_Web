import type { ReactNode } from 'react'

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '행사 안내',
  description: 'GDGoC INHA 행사의 일정과 내용을 확인하고 신청하세요.'
})

export default function EventDetailLayout({ children }: { children: ReactNode }) {
  return children
}
