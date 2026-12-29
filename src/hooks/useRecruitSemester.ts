'use client'

import { useEffect, useState } from 'react'

import { useRecruitCorePeriod } from '@/hooks/useRecruitCorePeriod'
import { publicClient } from '@/lib/api/publicClient'
import { fetchCurrentSemester } from '@/services/semester/semesterClient'

/**
 * 지원 화면에 붙는 학기 표기. 예: `2027-1`
 *
 * 손으로 적지 않고 지원서가 실제로 저장되는 학기를 쓴다. 운영진은 「모집 관리」의 회차, 부원은
 * 「학기 관리」에서 전환한 현재 학기다. 따로 적어 두면 한쪽만 고쳐져 지난 학기가 남는다.
 * 받기 전이거나 받지 못하면 빈 문자열이다. 틀린 학기를 보여주느니 비워 둔다.
 */
export function useRecruitSemester() {
  const { period } = useRecruitCorePeriod()
  const [member, setMember] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchCurrentSemester(publicClient)
      .then(({ label }) => active && setMember(label))
      .catch((error) => {
        console.error('[리크루팅] 현재 학기를 불러오지 못했습니다.', error)
        if (active) setMember('')
      })
    return () => {
      active = false
    }
  }, [])

  return { core: period?.session ?? '', member: member ?? '' }
}
