'use client'

import { useEffect, useState, type FormEvent } from 'react'

import AdminCategoryNav from '@/components/admin/dashboard/AdminCategoryNav'
import AdminHeader from '@/components/admin/dashboard/AdminHeader'
import AdminPagination from '@/components/admin/dashboard/AdminPagination'
import {
  ADMIN_ACCENT_BUTTON,
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_GHOST_BUTTON,
  ADMIN_PAGE,
  ADMIN_PILL,
  ADMIN_PILL_SELECT,
  ADMIN_SEARCH_INPUT,
  ADMIN_TABLE_CARD,
  ADMIN_TD,
  ADMIN_TD_MUTED,
  ADMIN_TH,
  ADMIN_TITLE,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { getTeamLabel } from '@/constant/team'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { fetchAuditLogs } from '@/services/audit/auditClient'
import { readClubError } from '@/services/club/clubClient'
import type { AuditLog, AuditLogFilter } from '@/types/audit'
import { formatRole } from '@/utils/auth/role'

const PAGE_SIZE = 50
const FIRST_ERROR_STATUS = 400
const FORBIDDEN_STATUS = 403

const HEADER_LINKS = [
  { label: '← 대시보드', href: '/dashboard' },
  { label: '온보딩 화면', href: '/' }
]
const SIBLING_SCREENS = [
  { label: 'Users', href: '/dashboard/users' },
  { label: 'Members', href: '/dashboard/members' },
  { label: '지난 학기 명단', href: '/dashboard/semesters' }
]
const COLUMNS = ['시각', '운영진', '행위', '대상', '바뀐 내용', '결과']
const EMPTY_FILTER: Required<AuditLogFilter> = { from: '', to: '', actor: '', action: '' }

/** 서버는 UTC 로 준다. 보는 사람의 시간대와 상관없이 한국 시간으로 보여준다. */
const formatOccurredAt = (value: string) =>
  new Date(value).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    dateStyle: 'medium',
    timeStyle: 'medium'
  })

const describeResult = (status: number) => {
  if (status < FIRST_ERROR_STATUS) return '성공'
  return status === FORBIDDEN_STATUS ? '권한 없음' : `실패 (${status})`
}

/** 비운 조건은 보내지 않는다. */
const toParams = (filter: Required<AuditLogFilter>): AuditLogFilter =>
  Object.fromEntries(
    Object.entries(filter)
      .map(([key, value]) => [key, value.trim()])
      .filter(([, value]) => value !== '')
  )

/** 운영진 감사로그. LEAD 이상이 읽기만 한다 — 고치거나 지우는 기능은 두지 않는다. */
export default function AuditLogPage() {
  const { apiClient } = useAuthenticatedApi()
  const [rows, setRows] = useState<AuditLog[] | null>(null)
  const [draft, setDraft] = useState(EMPTY_FILTER)
  const [filter, setFilter] = useState(EMPTY_FILTER)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)

  useEffect(() => {
    let stale = false
    fetchAuditLogs(apiClient, { ...toParams(filter), page: page - 1, size: PAGE_SIZE })
      .then((result) => {
        if (stale) return
        setRows(result.rows)
        setTotalPages(result.totalPages)
        setTotalElements(result.totalElements)
        setError(null)
      })
      .catch((err) => {
        if (stale) return
        if (isPermissionDenied(err)) setForbidden(true)
        setRows([])
        setError(readClubError(err, '감사 로그를 불러오지 못했습니다.'))
      })
    return () => {
      stale = true
    }
  }, [apiClient, filter, page])

  if (forbidden) return <ForbiddenScreen />

  const applyFilter = (next: Required<AuditLogFilter>) => {
    setDraft(next)
    setFilter(next)
    setPage(1)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    applyFilter(draft)
  }

  const field = (key: keyof AuditLogFilter, label: string, type: 'date' | 'text') => (
    <label className={ADMIN_PILL}>
      <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">{label}</span>
      <input
        type={type}
        value={draft[key]}
        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
        className={type === 'date' ? ADMIN_PILL_SELECT : `${ADMIN_SEARCH_INPUT} w-32`}
      />
    </label>
  )

  return (
    <main className={ADMIN_PAGE}>
      <AdminHeader links={HEADER_LINKS} />
      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p className={ADMIN_CAPTION}>Audit log</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>감사 로그</h1>
          <span className="text-[13px] text-admin-ink-dim">
            {totalElements}건 · 고치거나 지울 수 없습니다
          </span>
        </div>
        <AdminCategoryNav category="멤버 · 지원" current="감사 로그" siblings={SIBLING_SCREENS} />

        <form onSubmit={handleSubmit} className="mt-5 flex flex-wrap items-center gap-2.5">
          {field('from', '시작일', 'date')}
          {field('to', '종료일', 'date')}
          {field('actor', '운영진', 'text')}
          {field('action', '행위', 'text')}
          <button type="submit" className={ADMIN_ACCENT_BUTTON}>
            조회
          </button>
          <button
            type="button"
            onClick={() => applyFilter(EMPTY_FILTER)}
            className={ADMIN_GHOST_BUTTON}
          >
            초기화
          </button>
        </form>
        {error ? (
          <p role="alert" className={ADMIN_ERROR_BANNER}>
            {error}
          </p>
        ) : null}

        <div className={`${ADMIN_TABLE_CARD} mt-4`}>
          <table className="w-full min-w-max border-collapse">
            <thead>
              <tr>
                {COLUMNS.map((label) => (
                  <th key={label} className={ADMIN_TH}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows === null || rows.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className={ADMIN_EMPTY_CELL}>
                    {rows === null ? '불러오는 중…' : '조회된 기록이 없습니다.'}
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className={ADMIN_TR}>
                    <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                      {formatOccurredAt(row.occurredAt)}
                    </td>
                    <td className={`${ADMIN_TD} whitespace-nowrap`}>
                      {row.actorName}
                      <span className="mt-[3px] block text-[12px] text-admin-ink-dim">
                        {[
                          formatRole(row.actorRole, row.actorAdmin),
                          getTeamLabel(row.actorTeam),
                          row.actorUserId === null ? null : `#${row.actorUserId}`
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </td>
                    <td className={`${ADMIN_TD} whitespace-nowrap`}>{row.action}</td>
                    <td className={ADMIN_TD_MUTED}>{row.target ?? '-'}</td>
                    <td className={`${ADMIN_TD_MUTED} max-w-[320px] break-keep`}>
                      {row.detail ?? '-'}
                    </td>
                    <td
                      className={`${ADMIN_TD} whitespace-nowrap ${
                        row.status >= FIRST_ERROR_STATUS ? 'text-signal-err' : ''
                      }`}
                    >
                      {describeResult(row.status)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />
    </main>
  )
}
