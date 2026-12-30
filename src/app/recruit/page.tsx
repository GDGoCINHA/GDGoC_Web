'use client'

import { GdgLogo } from '@/components/ui/design-system'
import { RecruitAlertLink } from '@/components/recruit/RecruitAlertLink'
import { RecruitTypeRow } from '@/components/recruit/RecruitTypeRow'
import { useMemberRecruit } from '@/hooks/useMemberRecruit'
import { useRecruitCorePeriod } from '@/hooks/useRecruitCorePeriod'
import { useRecruitMemberPeriod } from '@/hooks/useRecruitMemberPeriod'
import { useRecruitSemester } from '@/hooks/useRecruitSemester'
import {
  formatKoreanDateShort,
  formatKoreanPeriodShort,
  UNDECIDED_TEXT
} from '@/constant/recruitSchedule'

export default function RecruitSelect() {
  const { core: coreSemester, member: memberSemester } = useRecruitSemester()
  const { period, failed } = useRecruitCorePeriod()
  const { period: memberPeriod, failed: memberFailed } = useRecruitMemberPeriod()

  // 운영진은 학기를 전환하기 전에 다음 학기 모집을 먼저 연다. 제목에는 앞선 학기를 쓰고,
  // 부원 모집 학기가 그와 다르면 부원 줄에 따로 적는다.
  const semesterLabel = coreSemester > memberSemester ? coreSemester : memberSemester
  const memberSemesterNote =
    memberSemester && memberSemester !== semesterLabel ? `${memberSemester}학기` : null

  // 조회에 실패하면 열어둔다. 제출은 서버가 최종 판정하므로 안전하다.
  const coreUnknown = failed || !period
  const coreOpen = coreUnknown || period.status === 'OPEN'
  const coreStatusLabel = coreUnknown
    ? '모집중'
    : period.status === 'OPEN'
      ? '모집중'
      : period.status === 'BEFORE_OPEN'
        ? `${formatKoreanDateShort(period.openAt)} 오픈`
        : '모집 마감'
  const corePeriodText = period
    ? formatKoreanPeriodShort(period.openAt, period.closeAt)
    : UNDECIDED_TEXT

  // 상시 모집이면 상태 문구가 이미 그렇게 말하므로 띠에 기간을 따로 달지 않는다.
  const memberRecruit = useMemberRecruit()
  const memberOpenLabel = memberRecruit.always ? '상시 모집 중' : '모집중'
  const memberUnknown = memberFailed || !memberPeriod
  const memberOpen = memberUnknown || memberPeriod.status === 'OPEN'
  const memberStatusLabel = memberUnknown
    ? memberOpenLabel
    : memberPeriod.status === 'OPEN'
      ? memberOpenLabel
      : memberPeriod.status === 'BEFORE_OPEN'
        ? `${formatKoreanDateShort(memberPeriod.openAt)} 오픈`
        : '모집 마감'

  return (
    <main className="mx-auto w-full max-w-[1120px] px-[clamp(20px,5vw,44px)] pb-[100px] pt-14">
      <div className="flex items-center gap-3">
        <GdgLogo mode="auto" />
        <h1 className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.24] tracking-[-0.03em]">
          GDGoC INHA {semesterLabel}
        </h1>
      </div>
      <p className="mt-3.5 text-base text-dusk-ink-600">지원 종류를 선택해 주세요.</p>

      {/* 띠는 border-top 만 갖는다. 마지막 줄 아래를 이 묶음이 닫는다. */}
      <div className="mt-10 border-b border-[rgba(240,234,228,0.14)]">
        <RecruitTypeRow
          index="01"
          title="Core"
          subtitle="운영진 · 서류 후 면접"
          period={corePeriodText}
          href="/recruit/core"
          statusLabel={coreStatusLabel}
          isOpen={coreOpen}
          accent="core"
        />
        <RecruitTypeRow
          index="02"
          title="Member"
          subtitle={['부원', memberSemesterNote, memberRecruit.joinNote]
            .filter(Boolean)
            .join(' · ')}
          period={memberRecruit.always ? undefined : memberRecruit.period}
          href="/recruit/member"
          statusLabel={memberStatusLabel}
          isOpen={memberOpen}
          accent="member"
        />
        {/* 띠 전체가 링크라 그 안에 넣으면 링크가 겹친다. 띠 바로 아래에 같은 칸으로 잇는다. */}
        <RecruitAlertLink />
      </div>

      <p className="mt-7 text-[13px] leading-[1.8] text-dusk-ink-800">
        ※ {memberRecruit.scheduleNote} 실제 지원 가능 여부는 서버에서 판정합니다.
      </p>
    </main>
  )
}
