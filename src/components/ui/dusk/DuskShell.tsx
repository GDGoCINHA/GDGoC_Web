import type { ReactNode } from 'react'

export default function DuskShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-dusk-base font-pretendard text-dusk-ink-100">
      {children}
    </div>
  )
}
