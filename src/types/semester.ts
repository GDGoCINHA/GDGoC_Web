import type { TeamValue } from '@/constant/team'
import type { UserRoleValue } from '@/types/profile'

/** 서버 `AdmissionSemester`. 예: `Y27_1` */
export type SemesterCode = `Y${number}_${1 | 2}`

export type StaffTeam = TeamValue

/** 전환할 때 지정할 수 있는 역할. ORGANIZER 이상은 Users 화면에서 바꾼다. */
export type NextStaffRole = 'CORE' | 'LEAD'

/** 이전 역할이 기록되지 않은 합격자의 지난 학기 역할. GUEST 면 명단에 남지 않는다. */
export type PreviousRole = 'GUEST' | 'MEMBER' | 'CORE' | 'LEAD'

export interface CurrentSemester {
  code: SemesterCode
  /** `2027-1` */
  label: string
}

export interface SemesterInfo extends CurrentSemester {
  status: 'ACTIVE' | 'CLOSED'
  startedAt: string
  closedAt?: string
  /** 보존한 명단 인원. 운영 중인 학기는 0. */
  rosterCount: number
}

/** 학기가 끝날 때 보존한 명단 한 줄. 연락처는 LEAD 이상과 HR 팀에게만 온다. */
export interface SemesterRosterRow {
  id: number
  userId?: number
  recruitMemberId?: number
  name: string
  studentId: string
  major: string
  role: UserRoleValue
  team?: StaffTeam
  isPayed: boolean
  roleAfter?: UserRoleValue
  phoneNumber?: string
  email?: string
}

export interface AcceptedStaff {
  userId: number
  name: string
  team?: StaffTeam
  /** 없으면 이전 역할이 기록되지 않은 합격자다. */
  roleBefore?: UserRoleValue
  roleAfter: UserRoleValue
}

export interface SemesterTransitionPreview {
  from: CurrentSemester
  to: CurrentSemester
  rosterCount: number
  paidWithoutAccountCount: number
  demoted: Partial<Record<UserRoleValue, number>>
  kept: Partial<Record<UserRoleValue, number>>
  accepted: AcceptedStaff[]
  undecidedCoreApplicationCount: number
  closingClubTerms: string[]
  unconfirmedClubCount: number
  pendingClubActivityCount: number
}

export interface SemesterTransitionResult {
  from: CurrentSemester
  to: CurrentSemester
  rosterCount: number
}
