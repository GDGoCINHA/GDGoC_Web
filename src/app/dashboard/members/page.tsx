'use client'

import { useCallback, useEffect, useState } from 'react'

import { toast } from '@/lib/toast'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import Loader from '@/components/ui/common/Loader'
import UserDetailsModal from '@/components/admin/UserDetailsModal'
import AdminCategoryNav from '@/components/admin/dashboard/AdminCategoryNav'
import AdminHeader from '@/components/admin/dashboard/AdminHeader'
import AdminPagination from '@/components/admin/dashboard/AdminPagination'
import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_GHOST_BUTTON,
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
  ADMIN_TH_RIGHT,
  ADMIN_TITLE,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import { formatMajorLabel } from '@/constant/majorOptions'
import { AUTO_ASSIGNED_LABEL, getTeamLabel, type TeamValue } from '@/constant/team'
import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { CORE_APPLICATION_MIN_ROLE, canManageMembers, formatRole } from '@/utils/auth/role'
import { formatPhoneNumberDisplay } from '@/utils/phoneNumber'
import { formatSemesterLabel, isPastSemester, semestersUpTo } from '@/utils/semester'
import { readClubError } from '@/services/club/clubClient'
import { fetchCurrentSemester } from '@/services/semester/semesterClient'
import type { UserRoleValue } from '@/types/profile'
import type { CurrentSemester, SemesterCode } from '@/types/semester'

type RecruitMemberSummary = {
  id: number
  name: string
  /** 지난 학기 지원자는 LEAD 이상과 HR 팀에게만 온다. */
  phoneNumber?: string | null
  major: string
  studentId: string
  admissionSemester: string | null
  isPayed: boolean
  createdAt?: string
  /** 지원 학기보다 앞서 활동한 학기. 최신 학기가 먼저 오고, 신규 지원자는 비어 있다. */
  previousSemesters?: CurrentSemester[]
}

/** 부원 지원서가 없는 이번 학기 운영진. 서버 StaffMemberResponse. */
type StaffMember = {
  userId: number
  name: string
  phoneNumber: string
  major: string
  studentId: string
  semester: SemesterCode
  role: UserRoleValue
  admin?: boolean
  team?: TeamValue | null
  /** 이번 학기 운영진 지원에 합격한 것이 아니라 지정되었거나 이어서 하는 사람. */
  autoAssigned: boolean
  isPayed: boolean
}

type RecruitMemberDetail = {
  id?: number
  name: string
  enrolledClassification?: string
  phoneNumber?: string
  email?: string
  gender?: string
  birth?: string
  major: string
  studentId: string
  admissionSemester?: string
  isPayed: boolean
  createdAt?: string
  updatedAt?: string
  answers?: {
    answers?: Array<{
      id: number
      inputType: string
      responseValue: unknown
    }>
  }
}

type MembersApiResponse = {
  code: number
  message: string
  data: RecruitMemberSummary[]
  meta?: {
    page: number
    size: number
    totalElements: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
    sort: string
    direction: string
  }
}

type MemberDetailApiResponse = {
  code: number
  message: string
  data: RecruitMemberDetail
}

const PAY_SEGMENTS = [
  { label: '미입금', value: false },
  { label: '입금 완료', value: true }
] as const

const ALL_SEMESTERS = 'ALL'

const HEADER_LINKS = [
  { label: '← 대시보드', href: '/dashboard' },
  { label: '온보딩 화면', href: '/' }
]

const SIBLING_SCREENS = [
  { label: '모집 관리', href: '/dashboard/recruit/?tab=member', minRole: 'LEAD' as const },
  { label: 'Users', href: '/dashboard/users' },
  { label: '학기 관리', href: '/dashboard/semesters' },
  {
    label: 'Core 지원서',
    href: '/dashboard/core/application',
    minRole: CORE_APPLICATION_MIN_ROLE
  },
  { label: 'Core 출석', href: '/dashboard/core/attendance' }
]

/**
 * 제출 시각. 목록의 기본 정렬이 createdAt DESC 이므로 이 칸이 정렬 기준을 눈으로 확인시켜 준다.
 * 서버는 Instant(UTC)로 내려주고 toLocaleString 이 보는 사람의 시간대로 옮긴다.
 */
function formatSubmittedAt(value?: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ko-KR', {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function PaymentToggle({
  isPayed,
  busy,
  disabled,
  onChange
}: {
  isPayed: boolean
  busy: boolean
  disabled: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-full border border-admin-line">
      {PAY_SEGMENTS.map((segment) => {
        const isPressed = isPayed === segment.value
        return (
          <button
            key={segment.label}
            type="button"
            disabled={disabled}
            aria-pressed={isPressed}
            aria-busy={busy && !isPressed}
            onClick={() => {
              if (!busy && !isPressed) onChange(segment.value)
            }}
            className={`whitespace-nowrap px-3 py-1.5 text-[12px] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
              isPressed
                ? 'bg-admin-accent text-admin-accent-ink'
                : 'text-admin-ink-dim hover:text-admin-ink'
            }`}
          >
            {segment.label}
          </button>
        )
      })}
    </div>
  )
}

export default function DashboardMembersPage() {
  const { apiClient } = useAuthenticatedApi()
  const { user } = useAuth()
  const canPay = canManageMembers(user)

  const [members, setMembers] = useState<RecruitMemberSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [semesterError, setSemesterError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)

  const [searchInput, setSearchInput] = useState('')
  const [question, setQuestion] = useState('')
  // 모집 기간에는 이번 학기 지원자만 보는 게 기본이다. 과거 기수는 드롭다운으로 전환한다.
  // 현재 학기는 운영진이 전환한 값이라 서버에 묻는다. 받기 전에는 null 이고 목록을 부르지 않는다.
  const [currentSemester, setCurrentSemester] = useState<SemesterCode | null>(null)
  const [semester, setSemester] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [size] = useState(20)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)

  const [staff, setStaff] = useState<StaffMember[]>([])
  const [staffError, setStaffError] = useState<string | null>(null)
  const [payUpdatingStaffId, setPayUpdatingStaffId] = useState<number | null>(null)

  const [selectedMember, setSelectedMember] = useState<RecruitMemberDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [payUpdatingMemberId, setPayUpdatingMemberId] = useState<number | null>(null)

  useEffect(() => {
    fetchCurrentSemester(apiClient)
      .then(({ code }) => {
        setCurrentSemester(code)
        setSemester((prev) => prev ?? code)
      })
      .catch((err) => {
        // 학기를 몰라도 지원자는 볼 수 있어야 한다.
        setSemesterError(readClubError(err, '현재 학기를 불러오지 못해 전체를 보여드립니다.'))
        setSemester((prev) => prev ?? ALL_SEMESTERS)
      })
  }, [apiClient])

  const fetchMembers = useCallback(async () => {
    if (semester === null) return
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get<MembersApiResponse>('/recruit/member', {
        params: {
          page: page - 1,
          size,
          sort: 'createdAt',
          dir: 'DESC',
          ...(question.trim() ? { question: question.trim() } : {}),
          ...(semester !== ALL_SEMESTERS ? { admissionSemester: semester } : {})
        }
      })

      setMembers(response.data?.data ?? [])
      setTotalPages(response.data?.meta?.totalPages || 1)
      setTotalElements(response.data?.meta?.totalElements || 0)
    } catch (e: any) {
      if (isPermissionDenied(e)) setForbidden(true)
      const message =
        e?.response?.data?.message ||
        '지원자 목록을 불러오지 못했습니다. 권한 또는 네트워크 상태를 확인해 주세요.'
      setError(message)
      setMembers([])
      setTotalPages(1)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }, [apiClient, page, question, semester, size])

  useEffect(() => {
    void fetchMembers()
  }, [fetchMembers])

  // 운영진은 부원 지원서가 없어 지원자 목록에 나오지 않는다. 몇십 명뿐이라 한 번에 받는다.
  useEffect(() => {
    apiClient
      .get<{ data: StaffMember[] }>('/recruit/member/staff')
      .then((response) => setStaff(response.data?.data ?? []))
      .catch((err) => setStaffError(readClubError(err, '운영진 명단을 불러오지 못했습니다.')))
  }, [apiClient])

  // 지금 운영진만 알 수 있으므로 지난 학기를 고르면 넣지 않는다. 지난 학기 운영진은 학기 관리의 명단에 있다.
  const keyword = question.trim().toLowerCase()
  const matchedStaff = isPastSemester(semester, currentSemester)
    ? []
    : staff.filter((person) => person.name.toLowerCase().includes(keyword))
  const visibleStaff = page === 1 ? matchedStaff : []

  const handleSearch = () => {
    setPage(1)
    setQuestion(searchInput)
  }

  // 입금 체크는 계정 역할까지 바꾼다 — 서버가 GUEST↔MEMBER 를 함께 옮긴다.
  // 한 번의 오클릭이 권한 변경으로 이어지므로 무엇이 바뀌는지 보여주고 확인을 받는다.
  const confirmPayChange = (memberName: string, nextState: boolean) => {
    const message = nextState
      ? `${memberName} 님을 '입금 완료'로 변경합니다.

` +
        `가입한 계정이 GUEST 라면 MEMBER 로 승격되어 자유게시판에 글을 쓸 수 있게 됩니다.

계속할까요?`
      : `${memberName} 님을 '미입금'으로 변경합니다.

` +
        `가입한 계정이 MEMBER 라면 GUEST 로 내려갑니다. (CORE 이상은 바뀌지 않습니다)

계속할까요?`

    return window.confirm(message)
  }

  const handleTogglePay = async (memberId: number, memberName: string, nextState: boolean) => {
    if (!confirmPayChange(memberName, nextState)) return

    try {
      setPayUpdatingMemberId(memberId)
      await apiClient.patch(`/recruit/member/${memberId}/payment`, { isPayed: nextState })
      setMembers((prev) =>
        prev.map((member) => (member.id === memberId ? { ...member, isPayed: nextState } : member))
      )

      if (selectedMember && selectedMember.studentId) {
        setSelectedMember((prev) => (prev ? { ...prev, isPayed: nextState } : prev))
      }
      toast.success(`${memberName} 님을 ${nextState ? '입금 완료로' : '미입금으로'} 바꿨습니다.`)
    } catch (e: any) {
      toast.error(readClubError(e, '입금 상태 변경에 실패했습니다.'))
    } finally {
      setPayUpdatingMemberId((prev) => (prev === memberId ? null : prev))
    }
  }

  const handleToggleStaffPay = async (person: StaffMember, nextState: boolean) => {
    const label = nextState ? '입금 완료' : '미입금'
    if (
      !window.confirm(`${person.name} 님을 '${label}'로 변경합니다. 운영진 역할은 바뀌지 않습니다.`)
    )
      return

    setPayUpdatingStaffId(person.userId)
    try {
      await apiClient.patch(`/recruit/member/staff/${person.userId}/payment`, {
        isPayed: nextState
      })
      setStaff((prev) =>
        prev.map((item) => (item.userId === person.userId ? { ...item, isPayed: nextState } : item))
      )
      toast.success(`${person.name} 님을 ${nextState ? '입금 완료로' : '미입금으로'} 바꿨습니다.`)
    } catch (err) {
      toast.error(readClubError(err, '입금 상태 변경에 실패했습니다.'))
    } finally {
      setPayUpdatingStaffId(null)
    }
  }

  const openDetail = async (memberId: number) => {
    try {
      setLoading(true)
      const response = await apiClient.get<MemberDetailApiResponse>(`/recruit/member/${memberId}`)
      setSelectedMember(response.data?.data ?? null)
      setDetailOpen(true)
    } catch (e: any) {
      toast.error(readClubError(e, '상세 정보를 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }

  if (forbidden) return <ForbiddenScreen />

  return (
    <div className={ADMIN_PAGE}>
      <AdminHeader links={HEADER_LINKS} />
      <Loader isLoading={loading} />

      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          Members
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>멤버 명단</h1>
          <span className="text-[14px] text-admin-ink-soft">
            전체 {totalElements + matchedStaff.length}명
            {matchedStaff.length > 0 ? ` (운영진 ${matchedStaff.length}명 포함)` : ''} · 페이지{' '}
            {page} / {totalPages}
          </span>
        </div>

        <AdminCategoryNav category="멤버 · 지원" current="Members" siblings={SIBLING_SCREENS} />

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

        {isPastSemester(semester, currentSemester) ? (
          <p className="mt-3 text-[13px] text-admin-ink-soft">
            보관된 학기입니다. 입금 상태를 바꿀 수 없습니다.
            {canPay ? '' : ' 전화번호와 지원서는 LEAD 이상과 HR팀만 볼 수 있습니다.'}
          </p>
        ) : null}

        {[error ?? semesterError, staffError].map((message) =>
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
                {['이름', '학과 · 학번', '지원 학기', '제출 시각', '전화번호', '회비'].map(
                  (label) => (
                    <th key={label} className={ADMIN_TH}>
                      {label}
                    </th>
                  )
                )}
                <th className={ADMIN_TH_RIGHT}>상세</th>
              </tr>
            </thead>
            <tbody>
              {visibleStaff.map((person) => (
                <tr key={`staff-${person.userId}`} className={ADMIN_TR}>
                  <td className={`${ADMIN_TD} whitespace-nowrap text-[15px]`}>
                    {person.name}
                    <span className="mt-1 block text-[12px] text-admin-accent">
                      운영진 · {formatRole(person.role, person.admin)}
                      {person.team ? ` · ${getTeamLabel(person.team)}` : ''}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5">
                    <span className="block break-keep text-[14px] text-admin-ink-muted">
                      {formatMajorLabel(person.major)}
                    </span>
                    <span className="mt-[3px] block text-[12px] tabular-nums text-admin-ink-dim">
                      {person.studentId || '-'}
                    </span>
                  </td>
                  <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                    {formatSemesterLabel(person.semester)}
                  </td>
                  <td className={`${ADMIN_TD_MUTED} whitespace-nowrap`}>
                    {person.autoAssigned ? AUTO_ASSIGNED_LABEL : '운영진 지원'}
                  </td>
                  <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                    {person.phoneNumber ? formatPhoneNumberDisplay(person.phoneNumber) : '-'}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <PaymentToggle
                      isPayed={person.isPayed}
                      busy={payUpdatingStaffId === person.userId}
                      disabled={payUpdatingStaffId !== null || !canPay}
                      onChange={(next) => void handleToggleStaffPay(person, next)}
                    />
                  </td>
                  <td className={`${ADMIN_TD_MUTED} text-right`}>-</td>
                </tr>
              ))}
              {members.length === 0 && visibleStaff.length === 0 ? (
                <tr>
                  <td colSpan={7} className={ADMIN_EMPTY_CELL}>
                    조회된 지원자가 없습니다.
                  </td>
                </tr>
              ) : (
                members.map((member) => {
                  const isUpdating = payUpdatingMemberId === member.id
                  const previousSemesters = member.previousSemesters ?? []
                  const isPast = isPastSemester(member.admissionSemester, currentSemester)

                  return (
                    <tr key={member.id} className={ADMIN_TR}>
                      <td className={`${ADMIN_TD} whitespace-nowrap text-[15px]`}>
                        {member.name}
                        {previousSemesters.length > 0 ? (
                          <span className="mt-1 block text-[12px] text-admin-accent">
                            기존 부원 ·{' '}
                            {previousSemesters.map(({ label }) => label.slice(2)).join(', ')}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="block break-keep text-[14px] text-admin-ink-muted">
                          {formatMajorLabel(member.major)}
                        </span>
                        <span className="mt-[3px] block text-[12px] tabular-nums text-admin-ink-dim">
                          {member.studentId || '-'}
                        </span>
                      </td>
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                        {formatSemesterLabel(member.admissionSemester)}
                      </td>
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                        {formatSubmittedAt(member.createdAt)}
                      </td>
                      <td className={`${ADMIN_TD_MUTED} whitespace-nowrap tabular-nums`}>
                        {member.phoneNumber ? formatPhoneNumberDisplay(member.phoneNumber) : '-'}
                      </td>
                      <td className="px-3.5 py-2.5">
                        {/* 입금 체크는 계정 역할까지 바꾼다. 지금 상태가 어느 쪽인지 한눈에 보여야 한다. */}
                        <PaymentToggle
                          isPayed={member.isPayed}
                          busy={isUpdating}
                          disabled={payUpdatingMemberId !== null || !canPay || isPast}
                          onChange={(next) => void handleTogglePay(member.id, member.name, next)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                        <button
                          type="button"
                          disabled={isPast && !canPay}
                          onClick={() => void openDetail(member.id)}
                          className={ADMIN_GHOST_BUTTON}
                        >
                          보기
                        </button>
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

      <UserDetailsModal
        user={selectedMember}
        isOpen={detailOpen}
        preventClose={false}
        onClose={() => {
          setDetailOpen(false)
          setSelectedMember(null)
        }}
      />
    </div>
  )
}
