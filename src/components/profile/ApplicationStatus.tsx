'use client'

import { Fragment } from 'react'

import { formatKoreanDateTime } from '@/constant/recruitSchedule'
import { AUTO_ASSIGNED_LABEL } from '@/constant/team'
import type {
  ApplicationStatusValue,
  MyCoreApplication,
  MyMemberApplication
} from '@/types/profile'
import { cn } from '@/utils/cn'

const STATUS_CLASS: Record<ApplicationStatusValue, string> = {
  SUBMITTED: 'bg-[rgba(126,150,200,0.22)] text-[#A9BBE0]',
  IN_REVIEW: 'bg-[rgba(224,162,78,0.22)] text-[#E9C48A]',
  INTERVIEW: 'bg-[rgba(224,162,78,0.22)] text-[#E9C48A]',
  ACCEPTED: 'bg-[rgba(134,192,143,0.22)] text-[#A6D0AC]',
  REJECTED: 'bg-[rgba(217,117,106,0.22)] text-[#E5A79F]'
}

const ROW_CLASS =
  'flex w-full items-center gap-3.5 overflow-hidden rounded-full border border-[rgba(240,234,228,0.09)] bg-[rgba(240,234,228,0.05)] text-left'

const ROW_LABEL_CLASS =
  'min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap px-[22px] py-[15px] text-[15px] text-dusk-ink-400'

const ROW_STATUS_CLASS =
  'shrink-0 px-[22px] py-[15px] text-center text-sm mobile:min-w-[126px] pc:min-w-[140px]'

const STATUS_LABEL: Record<ApplicationStatusValue, string> = {
  SUBMITTED: 'SUBMITTED',
  IN_REVIEW: 'IN-REVIEW',
  INTERVIEW: 'INTERVIEW',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
}

/**
 * 불합격 뒤 다시 지원하면 지원서가 여러 건이 된다. 목록은 이번 회차만 담으므로 차수로 구분된다.
 * 회차까지 적으면 휴대폰에서 정작 차수가 잘린다.
 */
export const coreApplicationTitle = ({ round }: Pick<MyCoreApplication, 'round'>) =>
  `운영진 지원서 · ${round}차`

/** 서류를 통과한 지원자에게 보이는 면접 안내. 면접관은 서버가 알려 주지 않는다. */
function InterviewNotice({ application }: { application: MyCoreApplication }) {
  const { interviewAt, interviewLocation, interviewNotice } = application

  return (
    <dl className="mx-[22px] flex flex-col gap-1.5 text-[15px] leading-[1.7] text-dusk-ink-400">
      {[
        ['면접 일시', interviewAt ? formatKoreanDateTime(interviewAt) : '추후 안내'],
        ['장소', interviewLocation ?? '추후 안내'],
        ['안내', interviewNotice]
      ].map(([label, value]) =>
        value ? (
          <div key={label} className="flex gap-3">
            <dt className="w-[68px] shrink-0 text-dusk-ink-800">{label}</dt>
            <dd className="min-w-0 whitespace-pre-wrap break-words">{value}</dd>
          </div>
        ) : null
      )}
    </dl>
  )
}

/** 클릭하면 지원서 내용을 펼친다. 전에는 상태만 보이고 눌러도 아무 일이 없었다. */
function ApplicationRow({
  label,
  statusLabel,
  statusClass,
  onClick
}: {
  label: string
  statusLabel: string
  statusClass: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(ROW_CLASS, 'transition-colors hover:bg-[rgba(240,234,228,0.09)]')}
    >
      <span className={ROW_LABEL_CLASS}>{label}</span>
      {/* 좁은 화면에서는 상태 칸에 자리를 내준다. 줄이 두 줄로 접히면 알약 모양이 깨진다. */}
      <span className="shrink-0 text-xs text-dusk-ink-800 mobile:hidden" aria-hidden>
        내용 보기
      </span>
      <span className={cn(ROW_STATUS_CLASS, statusClass)}>{statusLabel}</span>
    </button>
  )
}

/** 지원서 없이 운영진이 된 사람. 열어 볼 지원서가 없어 누를 수 없다. */
function AutoAssignedRow() {
  return (
    <div className={ROW_CLASS}>
      <span className={ROW_LABEL_CLASS}>운영진</span>
      <span className={cn(ROW_STATUS_CLASS, STATUS_CLASS.ACCEPTED)}>{AUTO_ASSIGNED_LABEL}</span>
    </div>
  )
}

interface ApplicationStatusProps {
  coreApplications: MyCoreApplication[]
  memberApplication: MyMemberApplication | null
  /** 이번 학기 운영진 지원서 없이 운영진인 사람. */
  autoAssignedStaff?: boolean
  loading?: boolean
  error?: string | null
  onOpenCore: (application: MyCoreApplication) => void
  onOpenMember: () => void
}

export default function ApplicationStatus({
  coreApplications,
  memberApplication,
  autoAssignedStaff = false,
  loading = false,
  error = null,
  onOpenCore,
  onOpenMember
}: ApplicationStatusProps) {
  const hasAny = autoAssignedStaff || coreApplications.length > 0 || memberApplication !== null

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-[-0.02em]">활동 및 신청 현황</h2>

      {loading ? (
        <p className="mt-6 text-[15px] text-dusk-ink-800">불러오는 중…</p>
      ) : error ? (
        <p className="mt-6 text-[15px] text-signal-err">{error}</p>
      ) : hasAny ? (
        <div className="mt-6 flex flex-col gap-3">
          {autoAssignedStaff ? <AutoAssignedRow /> : null}

          {coreApplications.map((application) => (
            <Fragment key={application.applicationId}>
              <ApplicationRow
                label={coreApplicationTitle(application)}
                statusLabel={STATUS_LABEL[application.resultStatus]}
                statusClass={STATUS_CLASS[application.resultStatus]}
                onClick={() => onOpenCore(application)}
              />
              {application.resultStatus === 'INTERVIEW' ? (
                <InterviewNotice application={application} />
              ) : null}
              {application.resultStatus === 'REJECTED' && application.documentPassed ? (
                <p className="mx-[22px] text-sm text-dusk-ink-800">면접까지 진행한 결과입니다.</p>
              ) : null}
            </Fragment>
          ))}

          {/* 부원 지원에는 합불 판정이 없다. 상태 칸은 제출 사실만 알린다. */}
          {memberApplication ? (
            <ApplicationRow
              label="부원 지원서"
              statusLabel="제출 완료"
              statusClass={STATUS_CLASS.SUBMITTED}
              onClick={onOpenMember}
            />
          ) : null}
        </div>
      ) : (
        <p className="mt-6 text-[15px] text-dusk-ink-800">제출한 지원서가 없습니다.</p>
      )}
    </section>
  )
}
