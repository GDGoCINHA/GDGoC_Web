import type { MyMemberApplication } from '@/types/profile'
import type { CurrentSemester } from '@/types/semester'

/** 부원 지원자 목록 한 줄. 서버 RecruitMemberSummaryResponse. */
export type RecruitMemberSummary = {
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

/** 지원서 상세. 마이페이지의 본인 조회와 같은 응답이고, 서버가 `null` 필드는 생략한다. */
export type RecruitMemberApplication = MyMemberApplication
