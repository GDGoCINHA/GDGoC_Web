'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_ERROR_BANNER,
  ADMIN_OPTION,
  ADMIN_PAGE,
  ADMIN_PILL,
  ADMIN_PILL_SELECT,
  ADMIN_TITLE
} from '@/components/admin/dashboard/adminStyles'
import { AlertMailPanel } from '@/components/admin/recruit-alert/AlertMailPanel'
import { AlertSettingPanel } from '@/components/admin/recruit-alert/AlertSettingPanel'
import { AlertStatsPanel } from '@/components/admin/recruit-alert/AlertStatsPanel'
import { AlertSubscriberPanel } from '@/components/admin/recruit-alert/AlertSubscriberPanel'
import Loader from '@/components/ui/common/Loader'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { RECRUIT_ALERT_COPY } from '@/constant/recruitAlert'
import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { readClubError } from '@/services/club/clubClient'
import { fetchAlertOverview } from '@/services/recruit/recruitAlertClient'
import type { RecruitAlertOverview, RecruitAlertType } from '@/types/recruitAlert'
import type { SemesterCode } from '@/types/semester'
import { canManageMembers } from '@/utils/auth/role'

/** 모집 알림 운영. 신청 창구를 여닫고, 현황을 보고, 메일을 보내고, 신청자를 지운다. */
export default function RecruitAlertAdminPage() {
  const { apiClient } = useAuthenticatedApi()
  const { user } = useAuth()
  const canManage = canManageMembers(user)

  const [overview, setOverview] = useState<RecruitAlertOverview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)
  /** 고르기 전에는 서버가 권하는 학기와 종류를 따른다. */
  const [pickedSemester, setPickedSemester] = useState<SemesterCode | null>(null)
  const [pickedType, setPickedType] = useState<RecruitAlertType | null>(null)
  const [version, setVersion] = useState(0)

  const reload = useCallback(async () => {
    setOverview(await fetchAlertOverview(apiClient))
    setVersion((prev) => prev + 1)
  }, [apiClient])

  useEffect(() => {
    let active = true
    fetchAlertOverview(apiClient)
      .then((next) => active && setOverview(next))
      .catch((err) => {
        if (!active) return
        if (isPermissionDenied(err)) setForbidden(true)
        setError(readClubError(err, '모집 알림 현황을 불러오지 못했습니다.'))
      })
    return () => {
      active = false
    }
  }, [apiClient])

  if (forbidden) return <ForbiddenScreen />
  if (!overview && !error) return <Loader />

  // 신청자를 모두 지운 학기는 목록에서 빠진다. 그때는 권하는 학기로 돌아간다.
  const semester =
    overview?.semesters.find((item) => item.semester === pickedSemester) ??
    overview?.semesters.find((item) => item.semester === overview.targetSemester)
  const alertType = pickedType ?? overview?.availableType ?? 'RECRUITMENT_OPEN'
  const stats = semester?.alerts.find((item) => item.alertType === alertType)
  const target = semester ? { semester: semester.semester, alertType } : null
  const targetKey = `${semester?.semester}-${alertType}`
  const targetLabel = `${semester?.label}학기 ${RECRUIT_ALERT_COPY[alertType].label}`

  return (
    <main className={ADMIN_PAGE}>
      <div className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p className={ADMIN_CAPTION}>Recruit alert</p>
        <h1 className={`${ADMIN_TITLE} mt-2`}>모집 알림</h1>

        {error ? (
          <p role="alert" className={ADMIN_ERROR_BANNER}>
            {error}
          </p>
        ) : null}

        {overview && semester && stats && target ? (
          <>
            {canManage ? null : (
              <p className="mt-3 text-[13px] text-admin-ink-dim">
                설정 변경·발송·신청자 관리는 LEAD 이상과 HR 팀만 할 수 있습니다.
              </p>
            )}

            <AlertSettingPanel
              overview={overview}
              apiClient={apiClient}
              canManage={canManage}
              onChange={reload}
            />

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <label className={ADMIN_PILL}>
                <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">학기</span>
                <select
                  value={semester.semester}
                  onChange={(e) => setPickedSemester(e.target.value as SemesterCode)}
                  className={ADMIN_PILL_SELECT}
                >
                  {overview.semesters.map((item) => (
                    <option key={item.semester} value={item.semester} className={ADMIN_OPTION}>
                      {item.label}
                      {item.semester === overview.targetSemester ? ' (신청받는 학기)' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className={ADMIN_PILL}>
                <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">종류</span>
                <select
                  value={alertType}
                  onChange={(e) => setPickedType(e.target.value as RecruitAlertType)}
                  className={ADMIN_PILL_SELECT}
                >
                  {semester.alerts.map((item) => (
                    <option key={item.alertType} value={item.alertType} className={ADMIN_OPTION}>
                      {RECRUIT_ALERT_COPY[item.alertType].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <AlertStatsPanel stats={stats} onRefresh={reload} />
            <AlertMailPanel
              key={`mail-${targetKey}`}
              target={target}
              targetLabel={targetLabel}
              stats={stats}
              closed={semester.closed}
              apiClient={apiClient}
              canManage={canManage}
              onSent={reload}
            />
            {canManage ? (
              <AlertSubscriberPanel
                key={`subscribers-${targetKey}`}
                target={target}
                targetLabel={targetLabel}
                version={version}
                apiClient={apiClient}
                onDeleted={reload}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  )
}
