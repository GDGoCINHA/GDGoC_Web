'use client'

import type { AxiosInstance } from 'axios'

import { InterviewInfo } from '@/components/admin/core-applications/InterviewInfo'
import { InterviewVotes } from '@/components/admin/core-applications/InterviewVotes'
import { ReviewDecision } from '@/components/admin/core-applications/ReviewDecision'
import { ReviewNotes } from '@/components/admin/core-applications/ReviewNotes'
import {
  formatDateTime,
  InfoList,
  ReviewCard,
  STATUS_LABEL
} from '@/components/admin/core-applications/reviewUi'
import { useCoreReview } from '@/components/admin/core-applications/useCoreReview'
import { ADMIN_ERROR_BANNER, ADMIN_GHOST_BUTTON } from '@/components/admin/dashboard/adminStyles'
import { useAuth } from '@/hooks/useAuth'
import type { CoreReview, CoreReviewDecision } from '@/types/recruitCoreReview'
import type { RecruitFormAnswer } from '@/types/recruitForm'

function DecisionRecord({ decision }: { decision: CoreReviewDecision }) {
  return (
    <InfoList
      rows={[
        ['처리', `${decision.byName ?? '알 수 없음'} · ${formatDateTime(decision.at)}`],
        ['메모', decision.note ?? '-']
      ]}
    />
  )
}

/** 지원서 하나를 서류 → 면접 → 최종 결정 순서로 심사한다. */
export function ReviewPanel({
  applicationId,
  formAnswers,
  apiClient,
  onChange
}: {
  applicationId: number
  formAnswers: RecruitFormAnswer[]
  apiClient: AxiosInstance
  /** 바뀔 때마다 부른다. 목록의 상태도 함께 바뀌게 한다. */
  onChange: (review: CoreReview) => void
}) {
  const { user } = useAuth()
  const { client, review, error, pending, reload, run } = useCoreReview(
    apiClient,
    applicationId,
    onChange
  )

  if (!review) {
    return error ? (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className={ADMIN_ERROR_BANNER}>
          {error}
        </p>
        <button type="button" onClick={() => void reload()} className={ADMIN_GHOST_BUTTON}>
          다시 시도
        </button>
      </div>
    ) : (
      <p className="text-[14px] text-admin-ink-dim">심사 상황을 불러오는 중...</p>
    )
  }

  const { canEdit } = review.permissions
  const notes = { notes: review.notes, pending, run }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 pt-2">
        <h3 className="text-[15px] font-semibold text-admin-ink">
          심사 · {STATUS_LABEL[review.resultStatus]}
        </h3>
        <button
          type="button"
          onClick={() =>
            void run('reload', (api) => api.fetchReview(), '최신 심사 상황으로 바꿨습니다.')
          }
          disabled={pending !== null}
          aria-busy={pending === 'reload'}
          className={ADMIN_GHOST_BUTTON}
        >
          새로고침
        </button>
      </div>

      <ReviewCard title="서류 의논" hint="리드 이상 운영진에게만 보입니다.">
        <ReviewNotes kind="DOCUMENT_COMMENT" canEdit={canEdit} {...notes} />
      </ReviewCard>

      {review.document ? (
        <>
          <ReviewCard title="서류 통과">
            <DecisionRecord decision={review.document} />
          </ReviewCard>
          <ReviewCard
            title="면접 정보"
            hint="일시·장소·안내는 저장하면 지원자의 내 정보에 보입니다."
          >
            <InterviewInfo
              review={review}
              availableTimes={formAnswers.filter(({ type }) => type === 'INTERVIEW_TIME')}
              client={client}
              pending={pending}
              run={run}
            />
          </ReviewCard>
          <ReviewCard title="면접 질문과 답변">
            <ReviewNotes kind="INTERVIEW_QNA" canEdit={canEdit} {...notes} />
          </ReviewCard>
          <ReviewCard title="면접 의논">
            <ReviewNotes kind="INTERVIEW_COMMENT" canEdit={canEdit} {...notes} />
          </ReviewCard>
          <ReviewCard
            title={`면접관 투표 · 동의 ${review.approvals}명`}
            hint={`면접관 최대 ${review.maxInterviewers}명 중 ${review.requiredApprovals}명 이상 동의하면 합격을 확정할 수 있습니다.`}
          >
            <InterviewVotes review={review} myUserId={user?.id} pending={pending} run={run} />
          </ReviewCard>
        </>
      ) : null}

      {review.result ? (
        <ReviewCard title={`최종 결과 · ${STATUS_LABEL[review.resultStatus]}`}>
          <DecisionRecord decision={review.result} />
        </ReviewCard>
      ) : null}
      {canEdit ? (
        <ReviewCard title={review.document ? '최종 결정' : '서류 결정'}>
          <ReviewDecision review={review} pending={pending} run={run} />
        </ReviewCard>
      ) : null}
    </div>
  )
}
