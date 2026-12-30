import type { ReactNode } from 'react'

import { NO_INDEX } from '@/lib/seo'

export const metadata = { title: '빙고', ...NO_INDEX }

export default function BingoLayout({ children }: { children: ReactNode }) {
  return children
}
