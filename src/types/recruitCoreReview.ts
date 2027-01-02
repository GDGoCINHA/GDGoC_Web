import type { TeamValue } from '@/constant/team'
import type { RecruitFormAnswer, RecruitSubmittedFile } from '@/types/recruitForm'

/**
 * 운영진 지원서 심사. 서버 `inha.gdgoc.domain.admin.recruit.core.dto` 와 같은 모양이라
 * **한쪽을 바꾸면 반대쪽도 같은 작업에서 고쳐야 한다.**
 */
export type RecruitCoreResultStatus =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'INTERVIEW'
  | 'ACCEPTED'
  | 'REJECTED'

export type RecruitCoreApplicantSummary = {
  applicationId: number
  name: string
  studentId: string
  major: string
  team: string
  resultStatus: RecruitCoreResultStatus
  documentPassed: boolean
  interviewAt: string | null
  session: string
  round: number
  createdAt: string
}

export type RecruitCoreApplicantDetail = {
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
  files: RecruitSubmittedFile[]
  previousApplications: {
    applicationId: number
    round: number
    team: string
    resultStatus: RecruitCoreResultStatus
    createdAt: string
  }[]
  createdAt: string
}

export type CoreReviewVote = 'APPROVE' | 'REJECT'

export type CoreReviewNoteKind = 'DOCUMENT_COMMENT' | 'INTERVIEW_COMMENT' | 'INTERVIEW_QNA'

/** 계정이 지워진 사람이 판단했으면 `byName` 이 비어 있다. */
export type CoreReviewDecision = {
  at: string
  byName: string | null
  note: string | null
}

export type CoreReviewInterviewer = {
  /** 계정이 지워졌으면 비어 있다. */
  userId: number | null
  name: string
  /** 면접관이 부족해 마지막 자리를 채운 사람. */
  substitute: boolean
  vote: CoreReviewVote | null
  comment: string | null
  votedAt: string | null
}

export type CoreReviewNote = {
  id: number
  kind: CoreReviewNoteKind
  question: string | null
  content: string
  authorName: string
  mine: boolean
  createdAt: string
  updatedAt: string
}

export type CoreReview = {
  resultStatus: RecruitCoreResultStatus
  /** 서류 통과 판단. 면접으로 넘기기 전이면 비어 있다. */
  document: CoreReviewDecision | null
  result: CoreReviewDecision | null
  interview: { at: string | null; location: string | null; notice: string | null }
  interviewers: CoreReviewInterviewer[]
  approvals: number
  requiredApprovals: number
  maxInterviewers: number
  notes: CoreReviewNote[]
  permissions: {
    canEdit: boolean
    canStartInterview: boolean
    canVote: boolean
    canAccept: boolean
    canReject: boolean
  }
}

export type CoreInterviewerCandidate = {
  userId: number
  name: string
  role: string
  admin?: boolean
  team: TeamValue | null
}

/** 저장할 면접 정보 전체. 비운 칸은 지운다. */
export type CoreInterviewInput = {
  interviewAt: string | null
  location: string | null
  notice: string | null
  interviewerIds: number[]
}

export type CoreReviewNoteInput = { question: string | null; content: string }
