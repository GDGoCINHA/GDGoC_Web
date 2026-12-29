'use client'

import { useState } from 'react'

import { FieldLabel, REVIEW_INPUT } from '@/components/admin/core-applications/reviewUi'
import type { RunReviewAction } from '@/components/admin/core-applications/useCoreReview'
import {
  ADMIN_ACCENT_BUTTON_SM,
  ADMIN_GHOST_BUTTON
} from '@/components/admin/dashboard/adminStyles'
import type { CoreReview, CoreReviewInterviewer, CoreReviewVote } from '@/types/recruitCoreReview'

const VOTE_LABEL: Record<CoreReviewVote, string> = { APPROVE: '합격 동의', REJECT: '반대' }

const VOTE_TONE: Record<CoreReviewVote, string> = {
  APPROVE: 'text-signal-ok',
  REJECT: 'text-signal-err'
}

function VoteForm({
  mine,
  busy,
  run
}: {
  /** 면접관으로 지정된 내 자리. 빈자리를 채우는 사람이면 없다. */
  mine: CoreReviewInterviewer | undefined
  busy: boolean
  run: RunReviewAction
}) {
  const [vote, setVote] = useState<CoreReviewVote | null>(mine?.vote ?? null)
  const [comment, setComment] = useState(mine?.comment ?? '')

  const cancel = async () => {
    if (await run((client) => client.cancelVote())) {
      setVote(null)
      setComment('')
    }
  }

  return (
    <div className="flex flex-col gap-3 border-t border-admin-line-soft pt-4">
      {mine ? null : (
        <p className="text-[13px] text-admin-ink-dim">
          면접관이 한 명 부족합니다. 투표하면 마지막 면접관으로 참여합니다.
        </p>
      )}
      <div role="radiogroup" aria-label="내 판단" className="flex flex-wrap gap-4">
        {(Object.keys(VOTE_LABEL) as CoreReviewVote[]).map((option) => (
          <label key={option} className="flex items-center gap-2 text-[14px] text-admin-ink">
            <input
              type="radio"
              name="core-review-vote"
              checked={vote === option}
              onChange={() => setVote(option)}
              className="accent-admin-accent"
            />
            {VOTE_LABEL[option]}
          </label>
        ))}
      </div>
      <FieldLabel label="판단 이유">
        <textarea
          rows={2}
          value={comment}
          maxLength={1000}
          onChange={(event) => setComment(event.target.value)}
          className={REVIEW_INPUT}
        />
      </FieldLabel>
      <div className="flex justify-end gap-2">
        {mine?.vote ? (
          <button
            type="button"
            onClick={() => void cancel()}
            disabled={busy}
            className={ADMIN_GHOST_BUTTON}
          >
            투표 취소
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            if (vote) void run((client) => client.vote(vote, comment.trim()))
          }}
          disabled={!vote || !comment.trim() || busy}
          className={ADMIN_ACCENT_BUTTON_SM}
        >
          {mine?.vote ? '투표 수정' : '투표'}
        </button>
      </div>
    </div>
  )
}

export function InterviewVotes({
  review,
  myUserId,
  busy,
  run
}: {
  review: CoreReview
  myUserId: number | undefined
  busy: boolean
  run: RunReviewAction
}) {
  const mine = review.interviewers.find(({ userId }) => userId !== null && userId === myUserId)

  return (
    <div className="flex flex-col gap-4">
      {review.interviewers.length === 0 ? (
        <p className="text-[14px] text-admin-ink-dim">
          면접관을 먼저 정해 주세요. 면접관만 투표할 수 있습니다.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {review.interviewers.map((interviewer, index) => (
            <li key={interviewer.userId ?? `deleted-${index}`} className="text-[14px]">
              <span className="text-admin-ink">{interviewer.name}</span>
              {interviewer.substitute ? (
                <span className="ml-2 text-[13px] text-admin-ink-dim">추가 참여</span>
              ) : null}
              <span
                className={`ml-2.5 text-[13px] ${
                  interviewer.vote ? VOTE_TONE[interviewer.vote] : 'text-admin-ink-dim'
                }`}
              >
                {interviewer.vote ? VOTE_LABEL[interviewer.vote] : '투표 전'}
              </span>
              {interviewer.comment ? (
                <p className="mt-1 whitespace-pre-wrap break-words leading-[1.7] text-admin-ink-muted">
                  {interviewer.comment}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {review.permissions.canVote ? <VoteForm mine={mine} busy={busy} run={run} /> : null}
    </div>
  )
}
