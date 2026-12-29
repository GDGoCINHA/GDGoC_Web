'use client'

import { useState } from 'react'

import { REVIEW_INPUT, REVIEW_REJECT_BUTTON } from '@/components/admin/core-applications/reviewUi'
import type { RunReviewAction } from '@/components/admin/core-applications/useCoreReview'
import { ADMIN_ACCENT_BUTTON } from '@/components/admin/dashboard/adminStyles'
import type { CoreReview } from '@/types/recruitCoreReview'

const MAX_NOTE_LENGTH = 2000

/** 서류 결과와 최종 결과를 정한다. 판단 메모는 운영진에게만 보인다. */
export function ReviewDecision({
  review: { resultStatus, approvals, requiredApprovals, permissions },
  pending,
  run
}: {
  review: CoreReview
  /** 처리 중인 동작의 key. 없으면 null 이다. */
  pending: string | null
  run: RunReviewAction
}) {
  const [note, setNote] = useState('')
  const [overwriteTeam, setOverwriteTeam] = useState(true)
  const interviewing = resultStatus === 'INTERVIEW'
  const blocked = pending !== null || !note.trim()

  const decide = async (question: string, ...action: Parameters<RunReviewAction>) => {
    if (!window.confirm(`${question}\n\n결과는 지원자의 내 정보에 바로 보입니다.`)) return
    if (await run(...action)) setNote('')
  }

  return (
    <div className="flex flex-col gap-3">
      <textarea
        aria-label="판단 메모"
        rows={3}
        value={note}
        maxLength={MAX_NOTE_LENGTH}
        onChange={(event) => setNote(event.target.value)}
        placeholder="판단한 이유를 적어 주세요. 필수이며, 지원자에게는 보이지 않습니다."
        className={REVIEW_INPUT}
      />
      {interviewing ? (
        <>
          <p className="break-keep text-[13px] text-admin-ink-dim">
            {permissions.canAccept
              ? `${approvals}명이 동의해 합격을 확정할 수 있습니다. 불합격으로 처리하려면 동의가 ${requiredApprovals}명 미만이어야 합니다.`
              : `합격 동의 ${approvals}/${requiredApprovals}명. ${requiredApprovals}명 이상 동의하면 합격을 확정할 수 있습니다.`}
          </p>
          <label className="flex items-center gap-2 text-[13px] text-admin-ink-muted">
            <input
              type="checkbox"
              checked={overwriteTeam}
              onChange={(event) => setOverwriteTeam(event.target.checked)}
              className="accent-admin-accent"
            />
            합격 처리할 때 기존 팀이 있어도 지원 팀으로 덮어쓰기
          </label>
        </>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() =>
            void decide(
              `${interviewing ? '최종' : '서류'} 불합격으로 처리할까요?`,
              'reject',
              (client) => client.reject(note.trim()),
              '불합격으로 처리했습니다.'
            )
          }
          aria-busy={pending === 'reject'}
          disabled={blocked || !permissions.canReject}
          className={REVIEW_REJECT_BUTTON}
        >
          {interviewing ? '최종 불합격' : '서류 불합격'}
        </button>
        {interviewing ? (
          <button
            type="button"
            onClick={() =>
              void decide(
                '최종 합격으로 확정할까요?',
                'accept',
                (client) => client.accept(note.trim(), overwriteTeam),
                '최종 합격으로 확정했습니다.'
              )
            }
            aria-busy={pending === 'accept'}
            disabled={blocked || !permissions.canAccept}
            className={ADMIN_ACCENT_BUTTON}
          >
            최종 합격 확정
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              void decide(
                '서류를 통과시키고 면접을 진행할까요?',
                'start-interview',
                (client) => client.startInterview(note.trim()),
                '면접 단계로 넘겼습니다.'
              )
            }
            aria-busy={pending === 'start-interview'}
            disabled={blocked || !permissions.canStartInterview}
            className={ADMIN_ACCENT_BUTTON}
          >
            면접 진행
          </button>
        )}
      </div>
    </div>
  )
}
