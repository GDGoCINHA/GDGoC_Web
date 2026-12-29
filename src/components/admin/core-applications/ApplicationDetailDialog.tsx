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
import { formatMajorLabel } from '@/constant/majorOptions'
import { readClubError } from '@/services/club/clubClient'
import { fetchCoreApplicant } from '@/services/recruit/recruitCoreReviewClient'
import type { CoreReview, RecruitCoreApplicantDetail } from '@/types/recruitCoreReview'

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-base/80 px-4 py-6 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="코어 지원서 상세"
        className="max-h-full w-full max-w-[900px] overflow-y-auto rounded-[20px] border border-admin-line-soft bg-admin-card p-6 shadow-admin-lift"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-admin-ink">
              코어 지원서 상세
            </h2>
            <p className="mt-1 text-[13px] text-admin-ink-dim">
              {detail
                ? `${detail.snapshot.name} · ${detail.team}`
                : error
                  ? '불러오지 못했습니다'
                  : '상세 로딩 중'}
            </p>
          </div>
          <button type="button" onClick={onClose} className={ADMIN_GHOST_BUTTON}>
            닫기
          </button>
        </div>

        {error ? (
          <p role="alert" className={ADMIN_ERROR_BANNER}>
            {error}
          </p>
        ) : null}

        {detail ? (
          <div className="mt-6 space-y-4">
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
      </div>
    </div>
  )
}
