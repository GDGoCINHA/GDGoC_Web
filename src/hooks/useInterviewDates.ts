'use client'

import { useMemo } from 'react'

import { listKoreanDates } from '@/constant/recruitSchedule'
import { useRecruitCorePeriod } from '@/hooks/useRecruitCorePeriod'

/** 모집 일정에 정한 면접 기간의 날짜(`2027-01-10`). 정하지 않았으면 빈 목록이다. */
export function useInterviewDates() {
  const { period, reload } = useRecruitCorePeriod()
  const { interviewOpenAt, interviewCloseAt } = period?.notice ?? {}
  const dates = useMemo(
    () =>
      interviewOpenAt && interviewCloseAt ? listKoreanDates(interviewOpenAt, interviewCloseAt) : [],
    [interviewOpenAt, interviewCloseAt]
  )
  return { dates, reload }
}
