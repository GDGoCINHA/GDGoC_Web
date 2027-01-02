import type { TeamValue } from '@/constant/team'

/**
 * 지원서 양식과 모집 안내. 서버 `inha.gdgoc.domain.recruit.form.dto` 와 같은 모양이라
 * **한쪽을 바꾸면 반대쪽도 같은 작업에서 고쳐야 한다.**
 */
export type RecruitQuestionType =
  | 'SHORT_TEXT'
  | 'LONG_TEXT'
  | 'LINK'
  | 'SINGLE_CHOICE'
  | 'MULTI_CHOICE'
  | 'DROPDOWN'
  | 'SINGLE_GRID'
  | 'MULTI_GRID'
  | 'SCALE'
  | 'RATING'
  | 'DATE'
  | 'TIME'
  | 'INTERVIEW_TIME'
  | 'FILE'
  | 'AGREEMENT'

export type RecruitScale = {
  min: number
  max: number
  minLabel: string | null
  maxLabel: string | null
}

/** 하루를 나눈 시간 칸. 날짜는 모집 일정의 면접 기간을 따른다. 하루의 끝은 `24:00` 이다. */
export type RecruitTimeSlots = {
  start: string
  end: string
  minutes: number
}

/** 아래 설정은 유형마다 필요한 것만 채우고 나머지는 비운다. 짝은 `QUESTION_SETTINGS` 에 있다. */
export type RecruitQuestion = {
  /** 답변을 잇는 열쇠. 문구를 고쳐도 바꾸지 않는다. */
  id: string
  type: RecruitQuestionType
  label: string
  helpText: string | null
  required: boolean
  /** 표에서는 열이 된다. */
  options: string[] | null
  maxLength: number | null
  /** MULTI_CHOICE 에서만 쓴다. 비우면 제한이 없다. */
  maxSelections: number | null
  /** 객관식과 체크박스에서 선택지 밖의 답을 직접 적을 수 있는지. */
  allowOther: boolean
  /** 표의 행. */
  rows: string[] | null
  scale: RecruitScale | null
  timeSlots: RecruitTimeSlots | null
  maxFiles: number | null
}

export type RecruitPrivacyRow = {
  category: string
  purposes: string[]
  fields: string
  retention: string
}

export type RecruitForm = {
  introNotes: string[]
  questions: RecruitQuestion[]
  /** 파일 첨부칸의 안내. 첨부칸이 있는 운영진 지원서에서만 쓴다. */
  attachmentNote: string | null
  privacy: RecruitPrivacyRow[]
}

/** 한 팀을 희망한 사람에게만 묻는 질문. 묻지 않는 팀이면 비어 있다. */
export type RecruitTeamForm = {
  questions: RecruitQuestion[]
}

export type RecruitTeamFormDocument = RecruitDocument<RecruitTeamForm> & { team: TeamValue }

/** ALWAYS 는 날짜 대신 「상시 모집」, PERIOD 는 모집 기간의 날짜를 보인다. 지원 창구를 여닫지는 않는다. */
export type MemberRecruitMode = 'ALWAYS' | 'PERIOD'

export type RecruitGuide = {
  memberRecruit: {
    mode: MemberRecruitMode
    joinNote: string
    scheduleNote: string
  }
  fee: {
    amount: string
    account: string
    notes: string[]
    footnote: string | null
  }
  chatNotes: string[]
  coreInterviewNotes: string[]
  coreActivityNotes: string[]
}

/** 저장된 문서와 판 번호. 저장하거나 지원서를 낼 때 본 판 번호를 함께 보낸다. */
export type RecruitDocument<T> = {
  revision: number
  content: T
}

export type RecruitUploadedFile = { key: string; name: string }

/** 제출한 지원서에 붙은 파일. 내용은 `id` 로 서버에 요청해 받는다 (`recruitFileClient`). */
export type RecruitSubmittedFile = {
  id: string
  name: string
  /** 우리 저장소에 없는 옛 파일의 주소. 서버가 전달할 수 없어 링크로만 연다. */
  externalUrl?: string | null
}

/** 표의 답변. 행 → 고른 열. */
export type RecruitGridAnswer = Record<string, string | string[]>

/** 작성 중인 답변. 유형마다 모양이 다르다. */
export type RecruitAnswerValue =
  | string
  | string[]
  | boolean
  | number
  | RecruitGridAnswer
  | RecruitUploadedFile[]

/** 질문 id → 답변. */
export type RecruitAnswers = Record<string, RecruitAnswerValue>

/** 제출한 답변. 양식이 바뀌어도 제출 당시의 질문 문구로 보인다. */
export type RecruitFormAnswer = {
  questionId: string
  type: RecruitQuestionType
  label: string
  /** 팀 질문이면 그 팀, 공통 질문이면 비어 있다. */
  team?: TeamValue | null
  value?:
    | string
    | string[]
    | boolean
    | number
    | { row: string; choices: string[] }[]
    | RecruitSubmittedFile[]
    | null
}
