'use client'

import { useEffect, useState } from 'react'

import {
  FieldLabel,
  formatDateTime,
  InfoList,
  REVIEW_INPUT
} from '@/components/admin/core-applications/reviewUi'
import type { RunReviewAction } from '@/components/admin/core-applications/useCoreReview'
import { ADMIN_ACCENT_BUTTON_SM } from '@/components/admin/dashboard/adminStyles'
import { fromKstInputValue, toKstInputValue } from '@/components/club/clubDate'
import { RecruitAnswerView } from '@/components/recruit/form/RecruitAnswerView'
import { getTeamLabel } from '@/constant/team'
import { readClubError } from '@/services/club/clubClient'
import type { CoreReviewClient } from '@/services/recruit/recruitCoreReviewClient'
import type { CoreInterviewerCandidate, CoreReview } from '@/types/recruitCoreReview'
import type { RecruitFormAnswer } from '@/types/recruitForm'
import { formatRole } from '@/utils/auth/role'

type Draft = { at: string; location: string; notice: string; interviewerIds: number[] }

const toDraft = ({ interview, interviewers }: CoreReview): Draft => ({
  at: interview.at ? toKstInputValue(interview.at) : '',
  location: interview.location ?? '',
  notice: interview.notice ?? '',
  interviewerIds: interviewers.flatMap(({ userId }) => (userId === null ? [] : [userId]))
})

/** 지원자마다 정하는 면접 일시·장소·안내와 면접관. */
export function InterviewInfo({
  review,
  availableTimes,
  client,
  pending,
  run
}: {
  review: CoreReview
  /** 지원자가 지원서에서 고른 면접 가능 일시. 묻지 않던 때의 지원서에는 없다. */
  availableTimes: RecruitFormAnswer[]
  client: CoreReviewClient
  /** 처리 중인 동작의 key. 없으면 null 이다. */
  pending: string | null
  run: RunReviewAction
}) {
  // 고친 칸만 들고 있는다. 그 사이 투표로 면접관이 바뀌어도 나머지는 서버 값을 따라간다.
  const [edits, setEdits] = useState<Partial<Draft>>({})
  const [candidates, setCandidates] = useState<CoreInterviewerCandidate[]>([])
  const [candidateError, setCandidateError] = useState<string | null>(null)
  const busy = pending !== null
  const { canEdit } = review.permissions

  useEffect(() => {
    if (!canEdit) return
    let active = true
    client
      .fetchCandidates()
      .then((next) => active && setCandidates(next))
      .catch(
        (err) =>
          active && setCandidateError(readClubError(err, '면접관 목록을 불러오지 못했습니다.'))
      )
    return () => {
      active = false
    }
  }, [client, canEdit])

  const times = availableTimes.map((answer) => (
    <div
      key={answer.questionId}
      className="whitespace-pre-wrap rounded-xl bg-admin-card px-4 py-3 text-[14px] leading-[1.7] text-admin-ink"
    >
      <p className="text-[13px] text-admin-ink-dim">지원자가 고른 {answer.label}</p>
      <RecruitAnswerView answer={answer} />
    </div>
  ))

  if (!canEdit) {
    return (
      <div className="flex flex-col gap-3">
        <InfoList
          rows={[
            ['일시', formatDateTime(review.interview.at)],
            ['장소', review.interview.location ?? '-'],
            ['안내', review.interview.notice ?? '-']
          ]}
        />
        {times}
      </div>
    )
  }

  const saved = toDraft(review)
  const draft = { ...saved, ...edits }
  const patch = (next: Partial<Draft>) => setEdits((prev) => ({ ...prev, ...next }))

  const votedIds = review.interviewers.flatMap(({ userId, vote }) =>
    userId !== null && vote ? [userId] : []
  )
  // 투표한 면접관은 뺄 수 없다. 서버도 거절한다.
  const interviewerIds = Array.from(new Set([...votedIds, ...draft.interviewerIds]))
  // 계정이 지워진 면접관은 고를 수 없지만, 투표했다면 자리는 그대로 차지한다.
  const deletedVoters = review.interviewers.filter(
    ({ userId, vote }) => userId === null && vote
  ).length
  const seats = interviewerIds.length + deletedVoters
  const dirty = JSON.stringify({ ...draft, interviewerIds }) !== JSON.stringify(saved)

  const toggle = (userId: number) =>
    patch({
      interviewerIds: interviewerIds.includes(userId)
        ? interviewerIds.filter((id) => id !== userId)
        : [...interviewerIds, userId]
    })

  const save = async () => {
    const done = await run(
      'interview',
      (api) =>
        api.updateInterview({
          interviewAt: draft.at ? fromKstInputValue(draft.at) : null,
          location: draft.location.trim() || null,
          notice: draft.notice.trim() || null,
          interviewerIds
        }),
      '면접 정보를 저장했습니다.'
    )
    if (done) setEdits({})
  }

  return (
    <div className="flex flex-col gap-3.5">
      {times}
      <div className="grid gap-3.5 pc:grid-cols-2">
        <FieldLabel label="면접 일시">
          <input
            type="datetime-local"
            value={draft.at}
            onChange={(event) => patch({ at: event.target.value })}
            className={REVIEW_INPUT}
          />
        </FieldLabel>
        <FieldLabel label="장소">
          <input
            type="text"
            value={draft.location}
            maxLength={200}
            placeholder="강의실 또는 화상 회의 주소"
            onChange={(event) => patch({ location: event.target.value })}
            className={REVIEW_INPUT}
          />
        </FieldLabel>
      </div>
      <FieldLabel label="지원자에게 보낼 안내 (선택)">
        <textarea
          rows={2}
          value={draft.notice}
          maxLength={500}
          onChange={(event) => patch({ notice: event.target.value })}
          className={REVIEW_INPUT}
        />
      </FieldLabel>

      <fieldset>
        <legend className="text-[13px] text-admin-ink-dim">
          면접관 {seats}/{review.maxInterviewers}명 (지원자에게 보이지 않습니다)
        </legend>
        {candidateError ? (
          <p className="mt-2 text-[13px] text-signal-err">{candidateError}</p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-2">
          {candidates.map((candidate) => {
            const selected = interviewerIds.includes(candidate.userId)
            const locked = votedIds.includes(candidate.userId)
            return (
              <label
                key={candidate.userId}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] ${
                  selected
                    ? 'border-admin-accent text-admin-ink'
                    : 'border-admin-line text-admin-ink-muted'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={busy || locked || (!selected && seats >= review.maxInterviewers)}
                  onChange={() => toggle(candidate.userId)}
                  className="accent-admin-accent"
                />
                {candidate.name}
                <span className="text-admin-ink-dim">
                  {[getTeamLabel(candidate.team), formatRole(candidate.role, candidate.admin)]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                {locked ? <span className="text-admin-ink-dim">투표함</span> : null}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex justify-end">
        <button
          type="button"
          aria-busy={pending === 'interview'}
          onClick={() => void save()}
          disabled={!dirty || busy}
          className={ADMIN_ACCENT_BUTTON_SM}
        >
          면접 정보 저장
        </button>
      </div>
    </div>
  )
}
