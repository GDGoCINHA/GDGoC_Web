import Link from 'next/link'

import { ADMIN_ACCENT_BUTTON, ADMIN_GHOST_BUTTON } from '@/components/admin/dashboard/adminStyles'
import type { SemesterTransitionResult } from '@/types/semester'

/** 전환을 마친 뒤의 안내. 이어서 할 일로 보낸다. */
export default function TransitionDone({ result }: { result: SemesterTransitionResult }) {
  return (
    <div
      role="status"
      className="flex flex-col items-start gap-4 rounded-[20px] border border-admin-line-soft bg-admin-card p-[22px] shadow-admin"
    >
      <h2 className="text-[17px] font-semibold">{result.to.label}학기로 전환했습니다</h2>
      <p className="break-keep text-[14px] leading-[1.6] text-admin-ink-soft">
        {result.from.label}학기 명단 {result.rosterCount}명을 보관했습니다. 이제 「온보딩 관리」에서{' '}
        {result.to.label} 부원 모집 기간과 학기 표기를 바꿔 주세요.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Link href="/dashboard/semesters/" className={ADMIN_GHOST_BUTTON}>
          보관된 명단 보기
        </Link>
        <Link href="/dashboard/landing/" className={ADMIN_ACCENT_BUTTON}>
          온보딩 관리로 이동
        </Link>
      </div>
    </div>
  )
}
