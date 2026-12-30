import type { SemesterCode } from '@/types/semester'

/**
 * 서버 `RecruitMemberAlertType`.
 *
 * - `RECRUITMENT_OPEN`: 모집 시작을 기다린다. 신입생·재학생 모두 신청한다.
 * - `STUDENT_ID_ISSUED`: 모집 중이지만 학번이 없는 신입생이 학번 발급을 기다린다.
 */
export type RecruitAlertType = 'RECRUITMENT_OPEN' | 'STUDENT_ID_ISSUED'

export interface RecruitAlertRequest {
  alertType: RecruitAlertType
  name: string
  /** 숫자만 */
  phoneNumber: string
  email: string
  privacyAgreement: boolean
  alertAgreement: boolean
}

/** 한 학기·한 종류의 신청자와 발송 현황. 같은 이메일은 한 명으로 센다. */
export interface RecruitAlertStats {
  alertType: RecruitAlertType
  requestedCount: number
  /** 아직 대기열에 넣지 않은 수. 지금 발송하면 이만큼 나간다. */
  unsentCount: number
  pendingCount: number
  sentCount: number
  failedCount: number
}

export interface RecruitAlertSemester {
  semester: SemesterCode
  /** `2027-1` */
  label: string
  /** 지난 학기라 현황만 볼 수 있고 보낼 수 없다. */
  closed: boolean
  alerts: RecruitAlertStats[]
}

export interface RecruitAlertSetting {
  alertType: RecruitAlertType
  enabled: boolean
}

export interface RecruitAlertOverview {
  /** 지금 신청하면 들어가는 학기. */
  targetSemester: SemesterCode
  /** 방문자가 지금 신청할 수 있는 알림. 신청을 받지 않으면 없다. */
  availableType?: RecruitAlertType
  settings: RecruitAlertSetting[]
  semesters: RecruitAlertSemester[]
}

/** 발송 화면이 고른 학기와 종류. */
export interface RecruitAlertTarget {
  semester: SemesterCode
  alertType: RecruitAlertType
}

export interface RecruitAlertMail {
  subject: string
  body: string
}

export type RecruitAlertMailStatus = 'PENDING' | 'SENT' | 'FAILED'

export interface RecruitAlertSubscriber {
  id: number
  name: string
  phoneNumber: string
  email: string
  createdAt: string
  /** 아직 보내지 않았으면 없다. */
  mailStatus?: RecruitAlertMailStatus
}
