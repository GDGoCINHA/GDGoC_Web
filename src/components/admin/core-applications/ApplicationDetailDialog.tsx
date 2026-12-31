'use client'

import type { AxiosInstance } from 'axios'
import { useCallback, useEffect, useState } from 'react'

import { ReviewPanel } from '@/components/admin/core-applications/ReviewPanel'
import {
  formatDateTime,
  InfoList,
  ReviewCard,
  STATUS_LABEL
} from '@/components/admin/core-applications/reviewUi'
import { ADMIN_ERROR_BANNER, ADMIN_GHOST_BUTTON } from '@/components/admin/dashboard/adminStyles'
import { FormAnswerSections } from '@/components/recruit/form/FormAnswerSections'
import { RecruitAnswerView } from '@/components/recruit/form/RecruitAnswerView'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import DuskDialog from '@/components/ui/dusk/DuskDialog'
import { formatMajorLabel } from '@/constant/majorOptions'
import { readClubError } from '@/services/club/clubClient'
import { fetchCoreApplicant } from '@/services/recruit/recruitCoreReviewClient'
import type { CoreReview, RecruitCoreApplicantDetail } from '@/types/recruitCoreReview'
import { cn } from '@/utils/cn'

/** 지원서 내용과 심사를 한 창에서 본다. 지원서를 바꿔 열 때는 `key` 로 새로 그린다. */
export function ApplicationDetailDialog({
  applicationId,
  apiClient,
  onOpen,
  onReviewChange,
  onClose
}: {
  applicationId: number
  apiClient: AxiosInstance
  /** 이전 차수의 지원서로 옮겨 간다. */
  onOpen: (applicationId: number) => void
  onReviewChange: (applicationId: number, review: CoreReview) => void
  onClose: () => void
}) {
  const [detail, setDetail] = useState<RecruitCoreApplicantDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchCoreApplicant(apiClient, applicationId)
      .then((next) => active && setDetail(next))
      .catch((err) => active && setError(readClubError(err, '지원서 상세를 불러오지 못했습니다.')))
    return () => {
      active = false
    }
  }, [apiClient, applicationId])

  const handleReviewChange = useCallback(
    (review: CoreReview) => onReviewChange(applicationId, review),
    [applicationId, onReviewChange]
  )

  return (
    <DuskDialog
      title="코어 지원서 상세"
      description={
        detail
          ? `${detail.snapshot.name} · ${detail.team}`
          : error
            ? '불러오지 못했습니다'
            : '상세 로딩 중'
      }
      size="lg"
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
                ['이름', detail.snapshot.name],
                ['학번', detail.snapshot.studentId],
                ['전공', formatMajorLabel(detail.snapshot.major)],
                ['전화번호', detail.snapshot.phone],
                ['이메일', detail.snapshot.email],
                ['모집', `${detail.session} ${detail.round}차`],
                ['지원 팀', detail.team],
                ['제출 시각', formatDateTime(detail.createdAt)]
              ]}
            />
          </ReviewCard>

          {detail.previousApplications.length > 0 ? (
            <ReviewCard title="이전 차수 지원서">
              <div className="flex flex-wrap gap-2">
                {detail.previousApplications.map((previous) => (
                  <button
                    key={previous.applicationId}
                    type="button"
                    onClick={() => onOpen(previous.applicationId)}
                    className={ADMIN_GHOST_BUTTON}
                  >
                    {previous.round}차 지원서 (
                    {STATUS_LABEL[previous.resultStatus] ?? previous.resultStatus}) 보기
                  </button>
                ))}
              </div>
            </ReviewCard>
          ) : null}

          <FormAnswerSections
            answers={detail.formAnswers}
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

          <ReviewCard title="첨부 파일">
            <div className="space-y-2">
              {detail.fileUrls.length > 0 ? (
                detail.fileUrls.map((url) => (
                  <SafeExternalLink
                    key={url}
                    href={url}
                    className="block break-all text-[14px] text-admin-accent underline underline-offset-2"
                    fallback={<p className="break-all text-[14px] text-admin-ink-dim">{url}</p>}
                  >
                    {url}
                  </SafeExternalLink>
                ))
              ) : (
                <p className="text-[14px] text-admin-ink-dim">첨부 파일이 없습니다.</p>
              )}
            </div>
          </ReviewCard>

          <ReviewPanel
            applicationId={applicationId}
            formAnswers={detail.formAnswers}
            apiClient={apiClient}
            onChange={handleReviewChange}
          />
        </div>
      ) : null}
    </DuskDialog>
  )
}
