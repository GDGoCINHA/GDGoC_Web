'use client'

import { formatKoreanPeriodShort, UNDECIDED_TEXT } from '@/constant/recruitSchedule'
import { useRecruitGuide } from '@/hooks/useRecruitDocument'
import { useRecruitMemberPeriod } from '@/hooks/useRecruitMemberPeriod'

/**
 * 부원 모집을 화면에 어떻게 보일지. 랜딩·지원 종류 선택·지원서가 함께 쓴다.
 *
 * 상시 모집이면 날짜를 보이지 않는다. 서버의 마감은 학기 말이라 그대로 그리면 실제 안내와 다르게
 * 읽힌다. 문구를 받기 전에는 빈 값이다 — 예전 문구가 잠깐 보였다가 바뀌지 않게 한다.
 */
export function useMemberRecruit() {
  const { guide, failed } = useRecruitGuide()
  const { period } = useRecruitMemberPeriod()
  const always = guide?.memberRecruit.mode === 'ALWAYS'
  const dates = period ? formatKoreanPeriodShort(period.openAt, period.closeAt) : UNDECIDED_TEXT

  return {
    always,
    /** `상시 모집` 또는 `8. 10.(월) ~ 8. 30.(일)` */
    period: guide ? (always ? '상시 모집' : dates) : failed ? UNDECIDED_TEXT : '',
    joinNote: guide?.memberRecruit.joinNote ?? '',
    scheduleNote: guide?.memberRecruit.scheduleNote ?? ''
  }
}
