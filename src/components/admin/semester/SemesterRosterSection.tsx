'use client'

import { useCallback, useEffect, useState } from 'react'

import AdminPagination from '@/components/admin/dashboard/AdminPagination'
import {
  ADMIN_CONTAINER,
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_OPTION,
  ADMIN_PILL,
  ADMIN_PILL_SELECT,
  ADMIN_SEARCH_FIELD,
  ADMIN_SEARCH_INPUT,
  ADMIN_TABLE_CARD,
  ADMIN_TD,
  ADMIN_TD_MUTED,
  ADMIN_TH,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import { formatMajorLabel } from '@/constant/majorOptions'
import { getTeamLabel, TEAM_VALUES } from '@/constant/team'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { readClubError } from '@/services/club/clubClient'
import { fetchSemesterRoster } from '@/services/semester/semesterClient'
import type { SemesterInfo, SemesterRosterRow } from '@/types/semester'
import { formatPhoneNumberDisplay } from '@/utils/phoneNumber'

const PAGE_SIZE = 20
const ALL = 'ALL'
const ROLE_FILTERS = ['MEMBER', 'CORE', 'LEAD', 'ORGANIZER', 'ADMIN'] as const

/** 보존한 지난 학기 명단. 읽기 전용이다. 고른 학기가 바뀌면 부모가 key 로 새로 그린다. */
export default function SemesterRosterSection({
  semester,
  showContacts
}: {
  semester: SemesterInfo
  showContacts: boolean
}) {
  const { apiClient } = useAuthenticatedApi()
  const [rows, setRows] = useState<SemesterRosterRow[] | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [q, setQ] = useState('')
  const [role, setRole] = useState<string>(ALL)
  const [team, setTeam] = useState<string>(ALL)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    let stale = false
    fetchSemesterRoster(apiClient, semester.code, {
      page: page - 1,
      size: PAGE_SIZE,
      ...(q ? { q } : {}),
      ...(role !== ALL ? { role } : {}),
      ...(team !== ALL ? { team } : {})
    })
      .then((result) => {
        if (stale) return
        setRows(result.rows)
        setTotalPages(result.totalPages)
        setTotalElements(result.totalElements)
        setError(null)
      })
      .catch((err) => {
        if (stale) return
        setRows([])
        setError(readClubError(err, '명단을 불러오지 못했습니다.'))
      })
    return () => {
      stale = true
    }
  }, [apiClient, page, q, role, semester.code, team])

  useEffect(load, [load])

  const search = () => {
    setPage(1)
    setQ(searchInput.trim())
  }

  const columns = ['이름', '학과 · 학번', '역할', '팀', '회비', '전환 후']
  if (showContacts) columns.push('연락처')

  return (
    <>
      <section className={`${ADMIN_CONTAINER} pt-6`}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-[17px] font-semibold">{semester.label}학기 명단</h2>
          <span className="text-[13px] text-admin-ink-dim">
            {totalElements}명 · 고칠 수 없습니다
            {showContacts ? '' : ' · 연락처는 LEAD 이상과 HR팀만'}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <label className={ADMIN_SEARCH_FIELD}>
            <span aria-hidden="true" className="text-[14px] text-admin-ink-dim">
              ⌕
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') search()
              }}
              onBlur={search}
              placeholder="이름 · 학번 검색"
              className={ADMIN_SEARCH_INPUT}
            />
          </label>
          <label className={ADMIN_PILL}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">역할</span>
            <select
              value={role}
              onChange={(e) => {
                setPage(1)
                setRole(e.target.value)
              }}
              className={ADMIN_PILL_SELECT}
            >
              <option value={ALL} className={ADMIN_OPTION}>
                전체
              </option>
              {ROLE_FILTERS.map((value) => (
                <option key={value} value={value} className={ADMIN_OPTION}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className={ADMIN_PILL}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">팀</span>
            <select
              value={team}
              onChange={(e) => {
                setPage(1)
                setTeam(e.target.value)
              }}
              className={ADMIN_PILL_SELECT}
            >
              <option value={ALL} className={ADMIN_OPTION}>
                전체
              </option>
              {TEAM_VALUES.map((value) => (
                <option key={value} value={value} className={ADMIN_OPTION}>
                  {getTeamLabel(value)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error ? (
          <p role="alert" className={ADMIN_ERROR_BANNER}>
            {error}
          </p>
        ) : null}

        <div className={`${ADMIN_TABLE_CARD} mt-4`}>
          <table className="w-full min-w-max border-collapse">
            <thead>
              <tr>
                {columns.map((label) => (
                  <th key={label} className={ADMIN_TH}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows === null || rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className={ADMIN_EMPTY_CELL}>
                    {rows === null ? '불러오는 중…' : '조회된 사람이 없습니다.'}
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className={ADMIN_TR}>
                    <td className={`${ADMIN_TD} whitespace-nowrap text-[15px]`}>{row.name}</td>
                    <td className="px-3.5 py-2.5">
                      <span className="block break-keep text-[14px] text-admin-ink-muted">
                        {formatMajorLabel(row.major)}
                      </span>
                      <span className="mt-[3px] block text-[12px] tabular-nums text-admin-ink-dim">
                        {row.studentId}
                      </span>
                    </td>
                    <td className={ADMIN_TD}>{row.role}</td>
                    <td className={ADMIN_TD_MUTED}>{getTeamLabel(row.team) || '-'}</td>
                    <td className={ADMIN_TD_MUTED}>{row.isPayed ? '납부' : '-'}</td>
                    <td className={ADMIN_TD_MUTED}>{row.roleAfter ?? '계정 없음'}</td>
                    {showContacts ? (
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap`}>
                        <span className="block tabular-nums">
                          {row.phoneNumber ? formatPhoneNumberDisplay(row.phoneNumber) : '-'}
                        </span>
                        <span className="block text-[12px] text-admin-ink-dim">{row.email}</span>
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />
    </>
  )
}
