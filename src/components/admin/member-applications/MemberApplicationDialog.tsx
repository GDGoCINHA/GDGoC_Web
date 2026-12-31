'use client'

import type { AxiosInstance } from 'axios'
import { useEffect, useState } from 'react'

import { formatDateTime, InfoList, ReviewCard } from '@/components/admin/core-applications/reviewUi'
import { ADMIN_ERROR_BANNER } from '@/components/admin/dashboard/adminStyles'
import { FormAnswerSections } from '@/components/recruit/form/FormAnswerSections'
import { RecruitAnswerView } from '@/components/recruit/form/RecruitAnswerView'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import DuskDialog from '@/components/ui/dusk/DuskDialog'
import { formatMajorLabel } from '@/constant/majorOptions'
import { ENROLLMENT_LABELS, GENDER_LABELS } from '@/constant/recruitMember'
import { readClubError } from '@/services/club/clubClient'
import { fetchMemberApplication } from '@/services/recruit/recruitMemberClient'
import type { RecruitMemberApplication } from '@/types/recruitMember'
import { cn } from '@/utils/cn'
import { formatPhoneNumberDisplay } from '@/utils/phoneNumber'
import { toSafeExternalUrl } from '@/utils/safeUrl'
import { formatSemesterLabel } from '@/utils/semester'

/** 부원 지원서 한 건을 읽는다. 코어 지원서 상세와 같은 모양이고, 합불 심사는 없다. */
export function MemberApplicationDialog({
  memberId,
  apiClient,
  onClose
}: {
  memberId: number
  apiClient: AxiosInstance
  onClose: () => void
}) {
  const [detail, setDetail] = useState<RecruitMemberApplication | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchMemberApplication(apiClient, memberId)
      .then((next) => active && setDetail(next))
      .catch((err) => active && setError(readClubError(err, '지원서 상세를 불러오지 못했습니다.')))
    return () => {
      active = false
    }
  }, [apiClient, memberId])

  const proofFileUrl = toSafeExternalUrl(
    detail?.answers?.answers.find((answer) => answer.inputType === 'PROOF_FILE')?.responseValue
  )

  return (
    <DuskDialog
      title="멤버 지원서 상세"
      description={
        detail
          ? `${detail.name} · ${formatSemesterLabel(detail.admissionSemester)}`
          : error
            ? '불러오지 못했습니다'
            : '상세 로딩 중'
      }
      size="lg"
      dismissible
      onClose={onClose}
    >
      {error ? (
        <p role="alert" className={cn(ADMIN_ERROR_BANNER, 'mt-0')}>
          {error}
        </p>
      ) : null}

      {detail ? (
        <div className="space-y-4">
          <ReviewCard title="기본 정보">
            <InfoList
              rows={[
                ['이름', detail.name],
                ['학번', detail.studentId],
                ['전공', formatMajorLabel(detail.major)],
                ['재학 상태', ENROLLMENT_LABELS[detail.enrolledClassification ?? ''] ?? '-'],
                ['성별', GENDER_LABELS[detail.gender ?? ''] ?? '-'],
                ['생년월일', detail.birth ?? '-'],
                ['전화번호', formatPhoneNumberDisplay(detail.phoneNumber)],
                ['이메일', detail.email],
                ['지원 학기', formatSemesterLabel(detail.admissionSemester)],
                ['제출 시각', formatDateTime(detail.createdAt)],
                ['회비', detail.isPayed ? '입금 완료' : '미입금']
              ]}
            />
          </ReviewCard>

          <FormAnswerSections
            answers={detail.formAnswers ?? []}
            headingClassName="pt-2 text-[15px] font-semibold text-admin-ink"
          >
            {(answer) => (
              <ReviewCard title={answer.label}>
                <p className="whitespace-pre-wrap break-keep text-[14px] leading-[1.7] text-admin-ink">
                  <RecruitAnswerView answer={answer} />
                </p>
              </ReviewCard>
            )}
          </FormAnswerSections>

          {proofFileUrl ? (
            <ReviewCard title="재학 상태 증빙 파일">
              <SafeExternalLink
                href={proofFileUrl}
                className="text-[14px] text-admin-accent underline underline-offset-2"
              >
                파일 열기
              </SafeExternalLink>
            </ReviewCard>
          ) : null}
        </div>
      ) : null}
    </DuskDialog>
  )
}
