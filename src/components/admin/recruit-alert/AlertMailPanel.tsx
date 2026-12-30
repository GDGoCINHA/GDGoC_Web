'use client'

import type { AxiosInstance } from 'axios'
import { useEffect, useState } from 'react'

import {
  ADMIN_ACCENT_BUTTON,
  ADMIN_ERROR_BANNER,
  ADMIN_GHOST_BUTTON
} from '@/components/admin/dashboard/adminStyles'
import {
  ALERT_INPUT,
  AlertPanel,
  ConfirmPhraseInput
} from '@/components/admin/recruit-alert/recruitAlertUi'
import { useAction } from '@/hooks/useAction'
import { toast } from '@/lib/toast'
import { readClubError } from '@/services/club/clubClient'
import {
  fetchAlertMail,
  retryFailedAlertMail,
  sendAlertMail
} from '@/services/recruit/recruitAlertClient'
import type { RecruitAlertStats, RecruitAlertTarget } from '@/types/recruitAlert'

const CONFIRM_PHRASE = '발송'
/** 서버 `RecruitMemberAlertMailSendRequest` 와 같다. */
const MAX_SUBJECT = 200
const MAX_BODY = 5000

/** 고른 학기·종류의 미발송 신청자에게 메일을 보낸다. 대상이 바뀌면 `key` 로 새로 그린다. */
export function AlertMailPanel({
  target,
  targetLabel,
  stats,
  closed,
  apiClient,
  canManage,
  onSent
}: {
  target: RecruitAlertTarget
  targetLabel: string
  stats: RecruitAlertStats
  closed: boolean
  apiClient: AxiosInstance
  canManage: boolean
  onSent: () => Promise<void>
}) {
  const { semester, alertType } = target
  const { pending, busy, run } = useAction()
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [phrase, setPhrase] = useState('')
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchAlertMail(apiClient, { semester, alertType })
      .then((mail) => {
        if (!active) return
        setSubject(mail.subject.trim())
        setBody(mail.body.trim())
      })
      .catch(
        (err) => active && setLoadError(readClubError(err, '메일 문구를 불러오지 못했습니다.'))
      )
    return () => {
      active = false
    }
  }, [alertType, apiClient, semester])

  const editable = canManage && !closed
  const canSend =
    editable &&
    !busy &&
    stats.unsentCount > 0 &&
    phrase.trim() === CONFIRM_PHRASE &&
    subject.trim() !== '' &&
    body.trim() !== ''

  const send = () =>
    run(
      'send',
      async () => {
        const count = await sendAlertMail(apiClient, {
          ...target,
          subject: subject.trim(),
          body: body.trim()
        })
        setPhrase('')
        toast.success(`${count}명에게 보낼 메일을 대기열에 넣었습니다.`)
        await onSent()
      },
      { failure: '메일을 보내지 못했습니다.' }
    )

  const retry = () =>
    run(
      'retry',
      async () => {
        const count = await retryFailedAlertMail(apiClient, target)
        toast.success(`실패한 메일 ${count}건을 다시 보냅니다.`)
        await onSent()
      },
      { failure: '실패한 메일을 다시 보내지 못했습니다.' }
    )

  return (
    <AlertPanel
      title="메일 발송"
      note={
        closed
          ? '지난 학기에는 보낼 수 없습니다.'
          : `${targetLabel} 신청자 중 아직 받지 않은 사람에게만 나갑니다.`
      }
    >
      {loadError ? (
        <p role="alert" className={ADMIN_ERROR_BANNER}>
          {loadError}
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-[13px] text-admin-ink-dim">
          제목
          <input
            value={subject}
            maxLength={MAX_SUBJECT}
            disabled={!editable}
            onChange={(e) => setSubject(e.target.value)}
            className={ALERT_INPUT}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-admin-ink-dim">
          본문 (입력한 그대로 나갑니다)
          <textarea
            value={body}
            maxLength={MAX_BODY}
            rows={14}
            disabled={!editable}
            onChange={(e) => setBody(e.target.value)}
            className={`${ALERT_INPUT} resize-y leading-[1.7]`}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <ConfirmPhraseInput
          phrase={CONFIRM_PHRASE}
          value={phrase}
          onChange={setPhrase}
          disabled={!editable || stats.unsentCount === 0}
        />
        <button
          type="button"
          aria-busy={pending === 'send'}
          disabled={!canSend}
          onClick={send}
          className={ADMIN_ACCENT_BUTTON}
        >
          {stats.unsentCount.toLocaleString()}명에게 발송
        </button>
        <button
          type="button"
          aria-busy={pending === 'retry'}
          disabled={!editable || busy || stats.failedCount === 0}
          onClick={retry}
          className={ADMIN_GHOST_BUTTON}
        >
          실패 {stats.failedCount.toLocaleString()}건 다시 보내기
        </button>
      </div>
    </AlertPanel>
  )
}
