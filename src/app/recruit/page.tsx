'use client'

import { useLandingContent } from '@/components/landing/LandingContentProvider'
import { RecruitTypeRow } from '@/components/recruit/RecruitTypeRow'
import { GdgLogo } from '@/components/ui/design-system/GdgLogo'
import { useRecruitStatus } from '@/hooks/useRecruitStatus'

export default function RecruitSelect() {
  const { semesterLabel } = useLandingContent()
  const { core, member } = useRecruitStatus()

  return (
    <main className="gdg-page break-keep pb-24 pt-10 pc:pt-16">
      <div className="flex items-center gap-2 pc:gap-3">
        <span aria-hidden className="inline-flex w-[42px] shrink-0 pc:w-[53px]">
          <GdgLogo mode="auto" />
        </span>
        <h1 className="font-google-sans-flex text-[clamp(21px,6.2vw,38px)] font-semibold leading-[1.24] tracking-[-0.03em]">
          GDGoC INHA {semesterLabel}
        </h1>
      </div>
      <p className="mt-3.5 text-base text-gray-700">지원 종류를 선택해 주세요.</p>

      <div className="mt-10 divide-y divide-gray-200 border-y border-gray-200 pc:mt-10">
        <RecruitTypeRow
          title="Core"
          subtitle="운영진 · 서류 후 면접"
          href="/recruit/core/"
          status={core}
        />
        <RecruitTypeRow
          title="Member"
          subtitle="부원 · 면접 없이 지원서로 합류"
          href="/recruit/member/"
          status={member}
        />
      </div>
      <p className="mt-6 text-sm leading-relaxed text-gray-600">
        부원은 학기 중 상시 모집합니다. 모집 일정은 한국 시간 기준입니다.
      </p>
    </main>
  )
}
