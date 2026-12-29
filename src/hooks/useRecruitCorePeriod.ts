'use client'

import { useCallback, useEffect, useState } from 'react'

import type { RecruitScheduleNotice } from '@/constant/recruitSchedule'

export type RecruitCorePeriodStatus = 'BEFORE_OPEN' | 'OPEN' | 'CLOSED'

export type RecruitCorePeriod = {
  session: string
  /** 같은 회차 안의 차수. 예전 서버에는 없으므로 없을 수 있다. */
  round?: number
  openAt: string
  closeAt: string
  status: RecruitCorePeriodStatus
  /** 화면에만 쓰는 안내 일정. 예전 서버에는 없으므로 없을 수 있다. */
  notice?: RecruitScheduleNotice | null
}

/**
 * 한 화면에서 여러 컴포넌트가 이 훅을 쓴다. 훅마다 따로 요청하면 첫 화면에서 같은 GET 이
 * 여러 번 나가므로 진행 중인 요청을 나눠 쓴다. 새로 고치기 전까지는 같은 값을 본다 —
 * 모집 기간은 보는 동안 바뀌는 값이 아니고, 실제 차단은 서버가 제출 시점에 한다.
 */
let inflight: Promise<unknown> | null = null

/** 관리자가 회차나 기간을 바꾼 뒤 부른다. 나눠 쓰던 응답을 버려 다음 화면이 새 값을 받는다. */
export const resetRecruitCorePeriod = () => {
  inflight = null
}

const load = (): Promise<unknown> => {
  inflight ??= (async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}/recruit/core/period`)
    if (!response.ok) throw new Error(`status ${response.status}`)

    const body = await response.json()
    // 응답이 { code, message, data } 로 감싸여 올 수도, 평평하게 올 수도 있다.
    return body?.data ?? body
  })().catch((error) => {
    // 실패한 약속을 남겨두면 다시 열어도 계속 실패한다.
    inflight = null
    throw error
  })

  return inflight
}

/**
 * 코어 모집 기간을 서버에서 가져온다.
 *
 * 인증이 필요 없는 공개 GET 이므로 authorizedClient 를 쓰지 않는다.
 * 실패해도 화면을 막지 않는다 — 호출부가 `failed` 를 보고 열어두도록 판단한다.
 */
export function useRecruitCorePeriod() {
  const [period, setPeriod] = useState<RecruitCorePeriod | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true

    const fetchPeriod = async () => {
      try {
        const payload = (await load()) as RecruitCorePeriod | undefined
        if (!active) return
        if (!payload?.status) throw new Error('status 없음')

        setPeriod(payload)
        setFailed(false)
      } catch (error) {
        if (!active) return
        console.error('[코어 리크루팅] 모집 기간을 불러오지 못했습니다.', error)
        setFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchPeriod()

    return () => {
      active = false
    }
  }, [version])

  /** 새 값을 받을 때까지 지금 값을 그대로 둔다. */
  const reload = useCallback(() => {
    resetRecruitCorePeriod()
    setVersion((current) => current + 1)
  }, [])

  return { period, loading, failed, reload }
}
