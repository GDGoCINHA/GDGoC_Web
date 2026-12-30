'use client'

import { useEffect, useState } from 'react'

import { fetchAvailableAlertType } from '@/services/recruit/recruitAlertClient'
import type { RecruitAlertType } from '@/types/recruitAlert'

/**
 * 방문자가 지금 신청할 수 있는 모집 알림. 모집 상태와 운영진 설정을 보고 서버가 정한다.
 *
 * 받기 전이거나 신청을 받지 않으면 `alertType` 이 `null` 이다. 조회에 실패해도 신청 링크만 숨기고
 * 지원 화면은 막지 않는다.
 */
export function useRecruitAlert() {
  const [alertType, setAlertType] = useState<RecruitAlertType | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    fetchAvailableAlertType()
      .then((next) => active && setAlertType(next))
      .catch((error) => {
        console.error('[모집 알림] 신청할 수 있는 알림을 불러오지 못했습니다.', error)
        if (active) setFailed(true)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return { alertType, loading, failed }
}
