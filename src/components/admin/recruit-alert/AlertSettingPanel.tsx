'use client'

import type { AxiosInstance } from 'axios'

import { AlertPanel } from '@/components/admin/recruit-alert/recruitAlertUi'
import { RECRUIT_ALERT_COPY } from '@/constant/recruitAlert'
import { useAction } from '@/hooks/useAction'
import { updateAlertSetting } from '@/services/recruit/recruitAlertClient'
import type { RecruitAlertOverview } from '@/types/recruitAlert'
import { cn } from '@/utils/cn'

/** 종류별로 지원 페이지의 신청 링크와 신청 화면을 켜고 끈다. */
export function AlertSettingPanel({
  overview,
  apiClient,
  canManage,
  onChange
}: {
  overview: RecruitAlertOverview
  apiClient: AxiosInstance
  canManage: boolean
  onChange: () => Promise<void>
}) {
  const { pending, busy, run } = useAction()

  return (
    <AlertPanel
      title="신청 받기"
      note="끄면 지원 페이지의 링크가 사라지고 신청도 받지 않습니다. 이미 받은 신청은 남습니다."
    >
      <ul className="divide-y divide-admin-line-row">
        {overview.settings.map(({ alertType, enabled }) => {
          const { label, exposure } = RECRUIT_ALERT_COPY[alertType]
          return (
            <li key={alertType} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-[15px] text-admin-ink">
                  {label}
                  {overview.availableType === alertType ? (
                    <span className="ml-2 text-[12px] text-signal-ok">지금 보이는 중</span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[13px] text-admin-ink-dim">{exposure}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={`${label} 신청 받기`}
                aria-busy={pending === alertType}
                disabled={busy || !canManage}
                onClick={() =>
                  run(
                    alertType,
                    async () => {
                      await updateAlertSetting(apiClient, alertType, !enabled)
                      await onChange()
                    },
                    {
                      success: `${label} 신청을 ${enabled ? '껐습니다' : '켰습니다'}.`,
                      failure: '설정을 바꾸지 못했습니다.'
                    }
                  )
                }
                className={cn(
                  'min-w-[68px] shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
                  enabled
                    ? 'border-admin-accent bg-admin-accent text-admin-accent-ink'
                    : 'border-admin-line text-admin-ink-muted'
                )}
              >
                {enabled ? '켜짐' : '꺼짐'}
              </button>
            </li>
          )
        })}
      </ul>
    </AlertPanel>
  )
}
