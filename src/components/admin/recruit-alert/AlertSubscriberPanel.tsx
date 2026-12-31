'use client'

import type { AxiosInstance } from 'axios'
import { useCallback, useEffect, useState } from 'react'

import AdminPagination from '@/components/admin/dashboard/AdminPagination'
import {
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_GHOST_BUTTON,
  ADMIN_TABLE_CARD,
  ADMIN_TD,
  ADMIN_TD_MUTED,
  ADMIN_TH,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import {
  ALERT_DANGER_BUTTON,
  AlertPanel,
  ConfirmPhraseInput
} from '@/components/admin/recruit-alert/recruitAlertUi'
import { useAction } from '@/hooks/useAction'
import { toast } from '@/lib/toast'
import { readClubError } from '@/services/club/clubClient'
import {
  deleteAlertSubscribers,
  deleteAllAlertSubscribers,
  fetchAlertSubscribers
} from '@/services/recruit/recruitAlertClient'
import type {
  RecruitAlertMailStatus,
  RecruitAlertSubscriber,
  RecruitAlertTarget
} from '@/types/recruitAlert'
import { formatPhoneNumberInput } from '@/utils/phoneNumber'

const PAGE_SIZE = 20
const CONFIRM_PHRASE = '전체 삭제'
const DELETE_WARNING =
  '발송 기록도 함께 지워지고, 대기 중인 메일은 나가지 않습니다. 되돌릴 수 없습니다.'
const COLUMNS = ['이름', '전화번호', '이메일', '신청일', '발송', '']

const MAIL_STATUS_LABEL: Record<RecruitAlertMailStatus, string> = {
  PENDING: '대기',
  SENT: '완료',
  FAILED: '실패'
}

const formatCreatedAt = (value: string) =>
  new Date(value).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    dateStyle: 'medium',
    timeStyle: 'short'
  })

/** 신청자 목록과 삭제. 대상이 바뀌면 `key` 로 새로 그려 고른 사람이 섞이지 않게 한다. */
export function AlertSubscriberPanel({
  target,
  targetLabel,
  version,
  apiClient,
  onDeleted
}: {
  target: RecruitAlertTarget
  targetLabel: string
  /** 바뀌면 목록을 다시 받는다. */
  version: number
  apiClient: AxiosInstance
  onDeleted: () => Promise<void>
}) {
  const { semester, alertType } = target
  const { pending, busy, run } = useAction()
  const [rows, setRows] = useState<RecruitAlertSubscriber[] | null>(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [confirmingAll, setConfirmingAll] = useState(false)
  const [phrase, setPhrase] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchAlertSubscribers(apiClient, { semester, alertType, page: page - 1, size: PAGE_SIZE })
      .then((result) => {
        if (!active) return
        // 마지막 페이지를 모두 지우면 빈 화면이 남는다. 앞 페이지로 옮긴다.
        if (page > result.totalPages) {
          setPage(result.totalPages)
          return
        }
        setRows(result.rows)
        setTotal(result.totalElements)
        setTotalPages(result.totalPages)
        setSelected(new Set())
        setError(null)
      })
      .catch((err) => active && setError(readClubError(err, '신청자를 불러오지 못했습니다.')))
    return () => {
      active = false
    }
  }, [alertType, apiClient, page, semester, version])

  const changePage = useCallback((next: number) => {
    setSelected(new Set())
    setPage(next)
  }, [])

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const remove = (key: string, task: () => Promise<number>) =>
    run(
      key,
      async () => {
        const count = await task()
        toast.success(`신청자 ${count}명을 삭제했습니다.`)
        await onDeleted()
      },
      { failure: '삭제하지 못했습니다.' }
    )

  const removeOne = (row: RecruitAlertSubscriber) => {
    if (!window.confirm(`${row.name} 님의 신청 정보를 정말 삭제할까요?\n\n${DELETE_WARNING}`))
      return
    void remove(`row-${row.id}`, () => deleteAlertSubscribers(apiClient, [row.id]))
  }

  const removeSelected = () => {
    if (!window.confirm(`고른 ${selected.size}명을 정말 삭제할까요?\n\n${DELETE_WARNING}`)) return
    void remove('selected', () => deleteAlertSubscribers(apiClient, [...selected]))
  }

  const closeConfirmAll = () => {
    setConfirmingAll(false)
    setPhrase('')
  }

  const removeAll = async () => {
    if (await remove('all', () => deleteAllAlertSubscribers(apiClient, target))) closeConfirmAll()
  }

  const allSelected = Boolean(rows?.length) && rows!.every((row) => selected.has(row.id))

  return (
    <AlertPanel
      title={`신청자 ${total.toLocaleString()}건`}
      note="같은 이메일로 전화번호가 다른 신청이 있으면 현황의 신청자 수보다 많을 수 있습니다."
      action={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-busy={pending === 'selected'}
            disabled={busy || selected.size === 0}
            onClick={removeSelected}
            className={ALERT_DANGER_BUTTON}
          >
            선택 삭제 ({selected.size})
          </button>
          <button
            type="button"
            disabled={busy || total === 0 || confirmingAll}
            onClick={() => setConfirmingAll(true)}
            className={ALERT_DANGER_BUTTON}
          >
            전체 삭제
          </button>
        </div>
      }
    >
      {confirmingAll ? (
        <div role="alert" className="mb-4 rounded-[14px] border border-signal-err px-4 py-4">
          <p className="text-[14px] leading-[1.7] text-admin-ink">
            {targetLabel} 신청 {total.toLocaleString()}건을 정말 모두 삭제할까요? {DELETE_WARNING}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <ConfirmPhraseInput
              phrase={CONFIRM_PHRASE}
              value={phrase}
              onChange={setPhrase}
              disabled={busy}
            />
            <button
              type="button"
              aria-busy={pending === 'all'}
              disabled={busy || phrase.trim() !== CONFIRM_PHRASE}
              onClick={removeAll}
              className={ALERT_DANGER_BUTTON}
            >
              모두 삭제
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={closeConfirmAll}
              className={ADMIN_GHOST_BUTTON}
            >
              취소
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className={ADMIN_ERROR_BANNER}>
          {error}
        </p>
      ) : null}

      <div className={ADMIN_TABLE_CARD}>
        <table className="w-full min-w-max border-collapse">
          <thead>
            <tr>
              <th className={ADMIN_TH}>
                <input
                  type="checkbox"
                  aria-label="이 페이지 모두 선택"
                  checked={allSelected}
                  disabled={busy || !rows?.length}
                  onChange={() =>
                    setSelected(new Set(allSelected ? [] : rows?.map((row) => row.id)))
                  }
                  className="size-4 cursor-pointer accent-admin-accent"
                />
              </th>
              {COLUMNS.map((column) => (
                <th key={column} className={ADMIN_TH}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows?.map((row) => (
              <tr key={row.id} className={ADMIN_TR}>
                <td className={ADMIN_TD}>
                  <input
                    type="checkbox"
                    aria-label={`${row.name} 선택`}
                    checked={selected.has(row.id)}
                    disabled={busy}
                    onChange={() => toggle(row.id)}
                    className="size-4 cursor-pointer accent-admin-accent"
                  />
                </td>
                <td className={ADMIN_TD}>{row.name}</td>
                <td className={ADMIN_TD_MUTED}>{formatPhoneNumberInput(row.phoneNumber)}</td>
                <td className={ADMIN_TD_MUTED}>{row.email}</td>
                <td className={ADMIN_TD_MUTED}>{formatCreatedAt(row.createdAt)}</td>
                <td className={ADMIN_TD_MUTED}>
                  {row.mailStatus ? MAIL_STATUS_LABEL[row.mailStatus] : '미발송'}
                </td>
                <td className={ADMIN_TD}>
                  <button
                    type="button"
                    aria-label={`${row.name} 삭제`}
                    aria-busy={pending === `row-${row.id}`}
                    disabled={busy}
                    onClick={() => removeOne(row)}
                    className={ALERT_DANGER_BUTTON}
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {!rows?.length ? (
              <tr>
                <td colSpan={COLUMNS.length + 1} className={ADMIN_EMPTY_CELL}>
                  {rows ? '신청자가 없습니다.' : error ? '' : '불러오는 중입니다.'}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <AdminPagination page={page} totalPages={totalPages} onChange={changePage} />
    </AlertPanel>
  )
}
