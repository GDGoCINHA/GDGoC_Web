'use client'

import Link from 'next/link'

import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import { RECRUIT_ALERT_COPY, RECRUIT_ALERT_PATH } from '@/constant/recruitAlert'
import { useRecruitAlert } from '@/hooks/useRecruitAlert'

/** 지원 종류 선택의 Member 칸에 붙는 모집 알림 신청 링크. 신청을 받지 않으면 그리지 않는다. */
export function RecruitAlertLink() {
  const { alertType } = useRecruitAlert()
  if (!alertType) return null

  const { prompt, linkLabel } = RECRUIT_ALERT_COPY[alertType]

  return (
    <div className="flex flex-col items-start gap-4 px-[clamp(20px,2.6vw,32px)] pb-[clamp(26px,3.4vw,40px)] min-[600px]:flex-row min-[600px]:items-center min-[600px]:justify-between min-[600px]:gap-x-8">
      <p className="break-keep text-[15px] leading-[1.7] text-dusk-ink-400">{prompt}</p>
      <Link href={RECRUIT_ALERT_PATH} className={`${DUSK_GHOST_BUTTON} shrink-0`}>
        {linkLabel}
      </Link>
    </div>
  )
}
