'use client'

import { AlertPanel } from '@/components/admin/recruit-alert/recruitAlertUi'
import { ADMIN_GHOST_BUTTON } from '@/components/admin/dashboard/adminStyles'
import { useAction } from '@/hooks/useAction'
import type { RecruitAlertStats } from '@/types/recruitAlert'

const ITEMS: { key: Exclude<keyof RecruitAlertStats, 'alertType'>; label: string }[] = [
  { key: 'requestedCount', label: '신청자' },
  { key: 'unsentCount', label: '미발송' },
  { key: 'pendingCount', label: '발송 대기' },
  { key: 'sentCount', label: '발송 완료' },
  { key: 'failedCount', label: '실패' }
]

export function AlertStatsPanel({
  stats,
  onRefresh
}: {
  stats: RecruitAlertStats
  onRefresh: () => Promise<void>
}) {
  const { busy, run } = useAction()

  return (
    <AlertPanel
      title="신청·발송 현황"
      note="같은 이메일은 한 명으로 셉니다. 대기 중인 메일은 1분마다 최대 100건씩 나갑니다."
      action={
        <button
          type="button"
          aria-busy={busy}
          disabled={busy}
          onClick={() => run('refresh', onRefresh, { failure: '현황을 불러오지 못했습니다.' })}
          className={ADMIN_GHOST_BUTTON}
        >
          새로고침
        </button>
      }
    >
      <dl className="grid grid-cols-2 gap-3 min-[600px]:grid-cols-5">
        {ITEMS.map(({ key, label }) => (
          <div key={key} className="rounded-[14px] border border-admin-line-soft px-4 py-3">
            <dt className="text-[13px] text-admin-ink-dim">{label}</dt>
            <dd className="mt-1 text-[22px] font-semibold tabular-nums text-admin-ink">
              {stats[key].toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>
    </AlertPanel>
  )
}
