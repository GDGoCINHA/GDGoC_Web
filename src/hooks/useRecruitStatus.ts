'use client'

import { formatKoreanDateShort, formatKoreanPeriodShort } from '@/constant/recruitSchedule'
import { useRecruitCorePeriod } from './useRecruitCorePeriod'
import { useRecruitMemberPeriod } from './useRecruitMemberPeriod'

function describe(
  { period, failed, loading }: ReturnType<typeof useRecruitMemberPeriod>,
  member = false
) {
  const status = period?.status
  const open = status === 'OPEN'
  const label = loading
    ? '일정 확인 중'
    : failed || !period
      ? '일정 확인 필요'
      : open
        ? member
          ? '상시 모집 중'
          : '모집 중'
        : status === 'BEFORE_OPEN'
          ? `${formatKoreanDateShort(period.openAt)} 모집 시작`
          : '모집 마감'
  // 일정 조회 장애가 지원 경로를 막지 않도록 한다. 실제 제출 가능 여부는 서버가 판정한다.
  return {
    period,
    label,
    open,
    available: open || failed || (!loading && !period),
    loading,
    dates: period && !member ? formatKoreanPeriodShort(period.openAt, period.closeAt) : undefined
  }
}

export type RecruitStatus = ReturnType<typeof describe>

export function useRecruitStatus() {
  const core = describe(useRecruitCorePeriod())
  const member = describe(useRecruitMemberPeriod(), true)
  const active = core.open || member.open
  const label =
    core.open && member.open
      ? '운영진 · 부원 모집 중'
      : core.open
        ? '운영진 모집 중'
        : member.open
          ? '부원 상시 모집 중'
          : core.loading || member.loading
            ? '모집 일정 확인 중'
            : core.period?.status === 'CLOSED' && member.period?.status === 'CLOSED'
              ? '모집 마감'
              : '모집 일정 안내'
  return { core, member, active, label }
}

export type Recruitment = ReturnType<typeof useRecruitStatus>
