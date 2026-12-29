'use client'

import type { ReactNode } from 'react'

import { RecruitNotice } from '@/components/recruit/RecruitNotice'
import Loader from '@/components/ui/common/Loader'
import { useRecruitForm } from '@/hooks/useRecruitDocument'
import type { RecruitType } from '@/types/landing.admin'
import type { RecruitDocument, RecruitForm } from '@/types/recruitForm'

/**
 * 지원서 질문을 받은 뒤에 폼을 연다.
 *
 * 모집 기간과 달리 조회에 실패하면 열지 않는다. 옛 질문을 보여 주면 답을 다 쓴 뒤에야 거절된다.
 */
export function RecruitFormGate({
  recruitType,
  children
}: {
  recruitType: RecruitType
  /** `reload` 는 양식을 다시 받는다. 그동안에도 폼은 내려가지 않는다. */
  children: (form: RecruitDocument<RecruitForm>, reload: () => void) => ReactNode
}) {
  const { document, failed, reload } = useRecruitForm(recruitType)

  if (document) return <>{children(document, reload)}</>
  if (!failed) return <Loader />

  return (
    <RecruitNotice
      title="지원서를 불러오지 못했습니다"
      message="일시적인 오류로 지원서 질문을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."
      action={{ label: '다시 시도', onClick: reload }}
    />
  )
}
