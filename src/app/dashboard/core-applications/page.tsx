'use client'

import { useCallback, useEffect, useState } from 'react'

import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import Loader from '@/components/ui/common/Loader'
import { ApplicationDetailDialog } from '@/components/admin/core-applications/ApplicationDetailDialog'
import {
  formatDateTime,
  STATUS_LABEL,
  STATUS_TONE
} from '@/components/admin/core-applications/reviewUi'
import AdminCategoryNav from '@/components/admin/dashboard/AdminCategoryNav'
import AdminHeader from '@/components/admin/dashboard/AdminHeader'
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
import { formatMajorLabel } from '@/constant/majorOptions'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { useRecruitCorePeriod } from '@/hooks/useRecruitCorePeriod'
import type {
  CoreReview,
  RecruitCoreApplicantSummary,
  RecruitCoreResultStatus
} from '@/types/recruitCoreReview'

type RecruitCoreApplicationPageResponse = {
  content?: RecruitCoreApplicantSummary[]
  page?: number
  size?: number
  totalElements?: number
  totalPages?: number
  last?: boolean
}

const STATUS_OPTIONS: Array<{ label: string; value: RecruitCoreResultStatus | 'ALL' }> = [
  { label: '전체', value: 'ALL' },
  { label: '제출', value: 'SUBMITTED' },
  { label: '검토 중', value: 'IN_REVIEW' },
  { label: '면접 진행', value: 'INTERVIEW' },
  { label: '합격', value: 'ACCEPTED' },
  { label: '불합격', value: 'REJECTED' }
]

const TEAM_OPTIONS = ['ALL', 'HQ', 'HR', 'PR_DESIGN', 'TECH', 'BD'] as const

const HEADER_LINKS = [
  { label: '← 대시보드', href: '/dashboard' },
  { label: '온보딩 화면', href: '/' }
]

const SIBLING_SCREENS = [
  { label: '모집 관리', href: '/dashboard/recruit/?tab=core' },
  { label: 'Users', href: '/dashboard/users' },
  { label: 'Members', href: '/dashboard/members' },
  { label: 'Core 출석', href: '/dashboard/core/attendance' }
]

/** 차수 필터에 항상 보여 줄 차수. 더 높은 차수를 모집 중이면 그만큼 늘린다. */
const MIN_ROUND_OPTIONS = 3

export default function DashboardCoreApplicationsPage() {
  const { apiClient } = useAuthenticatedApi()

  // 회차는 날짜로 짐작하지 않고 서버가 모집 중인 값을 쓴다. 직접 입력하면 그 값이 우선한다.
  const { period, loading: periodLoading } = useRecruitCorePeriod()
  const [sessionInput, setSessionInput] = useState<string | null>(null)
  const session = sessionInput ?? period?.session ?? ''
  const [selectedRound, setSelectedRound] = useState<number | 'ALL'>('ALL')
  const [selectedStatus, setSelectedStatus] = useState<RecruitCoreResultStatus | 'ALL'>('ALL')
  const [selectedTeam, setSelectedTeam] = useState<(typeof TEAM_OPTIONS)[number]>('ALL')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [applications, setApplications] = useState<RecruitCoreApplicantSummary[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)

  const [selectedApplicationId, setSelectedApplicationId] = useState<number | null>(null)
  const fetchApplications = useCallback(async () => {
    if (periodLoading) return
    if (!session.trim()) {
      setApplications([])
      setTotalPages(1)
      setTotalElements(0)
      setError('회차를 입력해 주세요.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get<RecruitCoreApplicationPageResponse>(
        '/admin/recruit/core/applications',
        {
          params: {
            session: session.trim(),
            page: page - 1,
            size: 20,
            ...(selectedRound !== 'ALL' ? { round: selectedRound } : {}),
            ...(selectedStatus !== 'ALL' ? { status: selectedStatus } : {}),
            ...(selectedTeam !== 'ALL' ? { team: selectedTeam } : {})
          }
        }
      )

      setApplications(response.data?.content ?? [])
      setTotalPages(response.data?.totalPages || 1)
      setTotalElements(response.data?.totalElements || 0)
    } catch (e: any) {
      if (isPermissionDenied(e)) setForbidden(true)
      setApplications([])
      setTotalPages(1)
      setTotalElements(0)
      setError(e?.response?.data?.message || '코어 지원서 목록을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [apiClient, page, periodLoading, selectedRound, selectedStatus, selectedTeam, session])

  useEffect(() => {
    void fetchApplications()
  }, [fetchApplications])

  const handleReviewChange = useCallback((applicationId: number, review: CoreReview) => {
    setApplications((prev) =>
      prev.map((item) =>
        item.applicationId === applicationId
          ? {
              ...item,
              resultStatus: review.resultStatus,
              documentPassed: review.document !== null,
              interviewAt: review.interview.at
            }
          : item
      )
    )
  }, [])

  const roundOptions = Array.from(
    { length: Math.max(MIN_ROUND_OPTIONS, period?.round ?? 1) },
    (_, index) => index + 1
  )

  if (forbidden) return <ForbiddenScreen />

  return (
    <div className={ADMIN_PAGE}>
      <AdminHeader links={HEADER_LINKS} />
      <Loader isLoading={loading} />

      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          Core Applications
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>코어 지원서</h1>
          <span className="text-[14px] text-admin-ink-soft">
            전체 {totalElements}건 · 페이지 {page} / {totalPages}
          </span>
        </div>

        <AdminCategoryNav category="멤버 · 지원" current="Core 지원서" siblings={SIBLING_SCREENS} />

        <div data-admin-reveal className="mt-3 flex flex-wrap items-center gap-2.5">
          <label className={ADMIN_SEARCH_FIELD}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">회차</span>
            <input
              type="text"
              value={session}
              onChange={(e) => {
                setPage(1)
                setSessionInput(e.target.value)
              }}
              placeholder="예: 2027-1"
              className={ADMIN_SEARCH_INPUT}
            />
          </label>

          <label className={ADMIN_PILL}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">차수</span>
            <select
              value={selectedRound}
              onChange={(e) => {
                setPage(1)
                setSelectedRound(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
              }}
              className={ADMIN_PILL_SELECT}
            >
              <option value="ALL" className={ADMIN_OPTION}>
                전체
              </option>
              {roundOptions.map((round) => (
                <option key={round} value={round} className={ADMIN_OPTION}>
                  {round}차
                </option>
              ))}
            </select>
          </label>

          <label className={ADMIN_PILL}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">상태</span>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setPage(1)
                setSelectedStatus(e.target.value as RecruitCoreResultStatus | 'ALL')
              }}
              className={ADMIN_PILL_SELECT}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className={ADMIN_OPTION}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className={ADMIN_PILL}>
            <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">팀</span>
            <select
              value={selectedTeam}
              onChange={(e) => {
                setPage(1)
                setSelectedTeam(e.target.value as (typeof TEAM_OPTIONS)[number])
              }}
              className={ADMIN_PILL_SELECT}
            >
              {TEAM_OPTIONS.map((team) => (
                <option key={team} value={team} className={ADMIN_OPTION}>
                  {team === 'ALL' ? '전체' : team}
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
      </section>

      <section data-admin-reveal className={`${ADMIN_CONTAINER} pt-4`}>
        <div className={ADMIN_TABLE_CARD}>
          <table className="w-full min-w-max border-collapse">
            <thead>
              <tr>
                {['이름', '학과 · 학번', '차수', '지원 팀', '상태', '면접 일시', '제출 시각'].map(
                  (label) => (
                    <th key={label} className={ADMIN_TH}>
                      {label}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className={ADMIN_EMPTY_CELL}>
                    조회된 지원서가 없습니다.
                  </td>
                </tr>
              ) : (
                applications.map((application) => (
                  <tr
                    key={application.applicationId}
                    onClick={() => setSelectedApplicationId(application.applicationId)}
                    className={`${ADMIN_TR} cursor-pointer`}
                  >
                    <td className={`${ADMIN_TD} whitespace-nowrap text-[15px]`}>
                      {application.name}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="block break-keep text-[14px] text-admin-ink-muted">
                        {formatMajorLabel(application.major)}
                      </span>
                      <span className="mt-[3px] block text-[12px] tabular-nums text-admin-ink-dim">
                        {application.studentId || '-'}
                      </span>
                    </td>
                    <td className={`${ADMIN_TD_MUTED} whitespace-nowrap`}>{application.round}차</td>
                    <td className={`${ADMIN_TD_MUTED} whitespace-nowrap`}>{application.team}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span
                        className={`text-[13px] ${STATUS_TONE[application.resultStatus] ?? 'text-admin-ink-muted'}`}
                      >
                        {/* 면접까지 본 불합격을 서류 불합격과 구분한다. */}
                        {application.resultStatus === 'REJECTED' && application.documentPassed
                          ? '최종 불합격'
                          : (STATUS_LABEL[application.resultStatus] ?? application.resultStatus)}
                      </span>
                    </td>
                    <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                      {formatDateTime(application.interviewAt)}
                    </td>
                    <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                      {formatDateTime(application.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      {selectedApplicationId !== null ? (
        // 지원서마다 새로 그린다. 다른 지원서에 쓰던 메모가 남으면 잘못 처리할 수 있다.
        <ApplicationDetailDialog
          key={selectedApplicationId}
          applicationId={selectedApplicationId}
          apiClient={apiClient}
          onOpen={setSelectedApplicationId}
          onReviewChange={handleReviewChange}
          onClose={() => setSelectedApplicationId(null)}
        />
      ) : null}
    </div>
  )
}
