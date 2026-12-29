import type { RecruitFormAnswer } from '@/types/recruitForm'
import type { CurrentSemester } from '@/types/semester'

/**
 * GUEST~ORGANIZER 는 직책이다. ADMIN 은 직책이 아니라 별도 권한이라 `admin` 으로 온다 —
 * 권한 등급을 비교할 때와, 분리하기 전에 남은 명단·감사로그에만 나온다.
 */
export type UserRoleValue = 'GUEST' | 'MEMBER' | 'CORE' | 'LEAD' | 'ORGANIZER' | 'ADMIN'

export type TeamValue = 'HQ' | 'HR' | 'PR_DESIGN' | 'TECH' | 'BD' | null

export type MembershipStatusValue = 'PENDING' | 'APPROVED' | 'REJECTED'

/** 활동한 학기와 그때의 역할·팀. */
export interface ActivitySemester extends CurrentSemester {
  role: UserRoleValue
  team?: TeamValue
}

/** 완주한 소모임. 지난 학기 소모임은 운영진만 열람하므로 이름과 기수만 온다. */
export interface CompletedClub {
  name: string
  termName: string
}

export interface UserProfile {
  id: number
  name: string
  email: string
  studentId: string
  major: string
  phoneNumber: string
  /** 직책 */
  userRole: UserRoleValue
  /** 직책과 별개인 최고 권한. 예전 서버에는 없다. */
  admin?: boolean
  team: TeamValue
  membershipStatus: MembershipStatusValue
  image: string | null
  /** 최신 학기가 먼저 온다. */
  activitySemesters?: ActivitySemester[]
  completedClubs?: CompletedClub[]
  /** 지난 학기 부원이 이번 학기에 아직 지원하지 않았을 때만 온다. */
  reapplySemester?: CurrentSemester | null
  /** 이번 학기 운영진 지원에 합격하지 않고 지정되었거나 이어서 하는 운영진. 예전 서버에는 없다. */
  autoAssignedStaff?: boolean
}

export interface UpdateProfilePayload {
  name: string
  major: string
  phoneNumber: string
}

export type ApplicationStatusValue =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'INTERVIEW'
  | 'ACCEPTED'
  | 'REJECTED'

export interface MyCoreApplication {
  applicationId: number
  session: string
  round: number
  team: string
  resultStatus: ApplicationStatusValue
  /** 서류를 통과했는지. 불합격이 서류에서인지 면접 뒤인지 가른다. */
  documentPassed: boolean
  interviewAt: string | null
  interviewLocation: string | null
  interviewNotice: string | null
}

export interface MyCoreApplicationDetail {
  applicationId: number
  session: string
  round: number
  snapshot: {
    name: string
    studentId: string
    phone: string
    major: string
    email: string
  }
  team: string
  formAnswers: RecruitFormAnswer[]
  fileUrls: string[]
  resultStatus: ApplicationStatusValue
  createdAt: string
  updatedAt: string
}

export interface MemberApplicationAnswer {
  id: number
  /** 서버 InputType enum 의 이름 — 'INTERESTS' 처럼 온다. 폼의 키(gdgInterest)가 아니다. */
  inputType: string
  responseValue: unknown
}

/**
 * 부원 지원서. 서버 SpecifiedMemberResponse 와 같은 모양이다.
 *
 * 코어와 달리 심사 상태가 없다 — 부원 지원은 합불 판정을 하지 않는다.
 */
export interface MyMemberApplication {
  id: number
  name: string
  enrolledClassification: string | null
  phoneNumber: string
  email: string
  gender: string | null
  birth: string | null
  major: string
  studentId: string
  admissionSemester: string | null
  isPayed: boolean
  createdAt: string
  updatedAt: string
  /** 증빙 파일만 여기서 읽는다. 질문의 답은 `formAnswers` 에 있다. */
  answers: { answers: MemberApplicationAnswer[] } | null
  formAnswers: RecruitFormAnswer[]
}
