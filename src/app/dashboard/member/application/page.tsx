'use client'

import { useEffect, useState } from 'react'

import { formatDateTime } from '@/components/admin/core-applications/reviewUi'
import AdminPagination from '@/components/admin/dashboard/AdminPagination'
import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_OPTION,
  ADMIN_PAGE,
  ADMIN_PILL,
  ADMIN_PILL_SELECT,
  ADMIN_SEARCH_FIELD,
  ADMIN_SEARCH_INPUT,
  ADMIN_TABLE_CARD,
  ADMIN_TD,
  ADMIN_TD_MUTED,
  ADMIN_TH,
  ADMIN_TITLE,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import { MemberApplicationDialog } from '@/components/admin/member-applications/MemberApplicationDialog'
import Loader from '@/components/ui/common/Loader'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { formatMajorLabel } from '@/constant/majorOptions'
import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { readClubError } from '@/services/club/clubClient'
import { fetchMemberApplicants } from '@/services/recruit/recruitMemberClient'
import { fetchCurrentSemester } from '@/services/semester/semesterClient'
import type { RecruitMemberSummary } from '@/types/recruitMember'
import type { SemesterCode } from '@/types/semester'
import { canManageMembers } from '@/utils/auth/role'
import { formatPhoneNumberDisplay } from '@/utils/phoneNumber'
import { formatSemesterLabel, isPastSemester, semestersUpTo } from '@/utils/semester'

const ALL_SEMESTERS = 'ALL'
const PAGE_SIZE = 20

/**
 * 부원 지원서 열람. 지원서를 낸 사람만 나오고 읽기만 한다.
 *
 * 운영진까지 포함한 명단과 회비 처리는 「Members」(`/dashboard/members/`)에서 한다.
 */
export default function DashboardMemberApplicationsPage() {
  const { apiClient } = useAuthenticatedApi()
  const { user } = useAuth()
  const canViewArchived = canManageMembers(user)

  const [currentSemester, setCurrentSemester] = useState<SemesterCode | null>(null)
  /** 현재 학기를 받기 전에는 null 이고 목록을 부르지 않는다. */
  const [semester, setSemester] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [name, setName] = useState('')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [semesterError, setSemesterError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [applicants, setApplicants] = useState<RecruitMemberSummary[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)

  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    fetchCurrentSemester(apiClient)
      .then(({ code }) => {
        if (!active) return
        setCurrentSemester(code)
        setSemester((prev) => prev ?? code)
      })
      .catch((err) => {
        if (!active) return
        // 학기를 몰라도 지원서는 볼 수 있어야 한다.
        setSemesterError(readClubError(err, '현재 학기를 불러오지 못해 전체를 보여드립니다.'))
        setSemester((prev) => prev ?? ALL_SEMESTERS)
      })
    return () => {
      active = false
    }
  }, [apiClient])

  useEffect(() => {
    if (semester === null) return
    // 조건을 빠르게 바꾸면 앞선 응답이 늦게 와 지금 조건의 목록을 덮을 수 있다.
    let active = true
    setLoading(true)
    setError(null)
    fetchMemberApplicants(apiClient, {
      page,
      size: PAGE_SIZE,
      name,
      semester: semester === ALL_SEMESTERS ? undefined : semester
    })
      .then((result) => {
        if (!active) return
        setApplicants(result.members)
        setTotalPages(result.totalPages)
        setTotalElements(result.totalElements)
      })
      .catch((err) => {
        if (!active) return
        if (isPermissionDenied(err)) setForbidden(true)
        setApplicants([])
        setTotalPages(1)
        setTotalElements(0)
        setError(readClubError(err, '부원 지원서 목록을 불러오지 못했습니다.'))
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [apiClient, name, page, semester])

  const handleSearch = () => {
    const next = searchInput.trim()
    if (next === name) return
    setPage(1)
    setName(next)
  }

  if (forbidden) return <ForbiddenScreen />

  return (
    <div className={ADMIN_PAGE}>
      <Loader isLoading={loading} />

      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          Member Applications
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>멤버 지원서</h1>
          <span className="text-[14px] text-admin-ink-soft">
            전체 {totalElements}건 · 페이지 {page} / {totalPages}
          </span>
        </div>

        <div data-admin-reveal className="mt-3 flex flex-wrap items-center gap-2.5">
          <label className={ADMIN_SEARCH_FIELD}>
            <span aria-hidden="true" className="text-[14px] text-admin-ink-dim">
              ⌕
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch()
              }}
              onBlur={handleSearch}
              placeholder="이름 검색"
              className={ADMIN_SEARCH_INPUT}
            />
          </label>

          <label className={ADMIN_PILL}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">지원 학기</span>
            <select
              value={semester ?? ''}
              disabled={semester === null}
              onChange={(e) => {
                setPage(1)
                setSemester(e.target.value)
              }}
              className={ADMIN_PILL_SELECT}
            >
              <option value={ALL_SEMESTERS} className={ADMIN_OPTION}>
                전체
              </option>
              {(currentSemester ? semestersUpTo(currentSemester) : []).map((option) => (
                <option key={option} value={option} className={ADMIN_OPTION}>
                  {formatSemesterLabel(option)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {canViewArchived ? null : (
          <p className="mt-3 text-[13px] text-admin-ink-soft">
            지난 학기 지원서와 전화번호는 LEAD 이상과 HR팀만 볼 수 있습니다.
          </p>
        )}

        {[semesterError, error].map((message) =>
          message ? (
            <p key={message} role="alert" className={ADMIN_ERROR_BANNER}>
              {message}
            </p>
          ) : null
        )}
      </section>

      <section data-admin-reveal className={`${ADMIN_CONTAINER} pt-4`}>
        <div className={ADMIN_TABLE_CARD}>
          <table className="w-full min-w-max border-collapse">
            <thead>
              <tr>
                {['이름', '학과 · 학번', '지원 학기', '전화번호', '제출 시각'].map((label) => (
                  <th key={label} className={ADMIN_TH}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {applicants.length === 0 ? (
                <tr>
                  <td colSpan={5} className={ADMIN_EMPTY_CELL}>
                    {loading ? '불러오는 중입니다.' : '조회된 지원서가 없습니다.'}
                  </td>
                </tr>
              ) : (
                applicants.map((applicant) => {
                  const locked =
                    !canViewArchived && isPastSemester(applicant.admissionSemester, currentSemester)
                  return (
                    <tr
                      key={applicant.id}
                      onClick={locked ? undefined : () => setSelectedId(applicant.id)}
                      className={`${ADMIN_TR} ${locked ? '' : 'cursor-pointer'}`}
                    >
                      <td className={`${ADMIN_TD} whitespace-nowrap text-[15px]`}>
                        {/* 키보드로도 열 수 있게 버튼으로 둔다. 클릭은 줄 전체가 받는다. */}
                        <button type="button" disabled={locked} aria-haspopup="dialog">
                          {applicant.name}
                        </button>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="block break-keep text-[14px] text-admin-ink-muted">
                          {formatMajorLabel(applicant.major)}
                        </span>
                        <span className="mt-[3px] block text-[12px] tabular-nums text-admin-ink-dim">
                          {applicant.studentId || '-'}
                        </span>
                      </td>
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                        {formatSemesterLabel(applicant.admissionSemester)}
                      </td>
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                        {applicant.phoneNumber
                          ? formatPhoneNumberDisplay(applicant.phoneNumber)
                          : '-'}
                      </td>
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                        {formatDateTime(applicant.createdAt)}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      {selectedId !== null ? (
        <MemberApplicationDialog
          key={selectedId}
          memberId={selectedId}
          apiClient={apiClient}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}
