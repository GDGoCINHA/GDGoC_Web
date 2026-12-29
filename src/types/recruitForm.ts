/**
 * 지원서 양식과 모집 안내. 서버 `inha.gdgoc.domain.recruit.form.dto` 와 같은 모양이라
 * **한쪽을 바꾸면 반대쪽도 같은 작업에서 고쳐야 한다.**
 */
export type RecruitQuestionType =
  | 'SHORT_TEXT'
  | 'LONG_TEXT'
  | 'SINGLE_CHOICE'
  | 'MULTI_CHOICE'
  | 'DROPDOWN'
  | 'DATE'
  | 'AGREEMENT'

export type RecruitQuestion = {
  /** 답변을 잇는 열쇠. 문구를 고쳐도 바꾸지 않는다. */
  id: string
  type: RecruitQuestionType
  label: string
  helpText: string | null
  required: boolean
  /** 선택형에서만 쓴다. */
  options: string[] | null
  /** 글을 쓰는 유형에서만 쓴다. */
  maxLength: number | null
  /** MULTI_CHOICE 에서만 쓴다. 비우면 제한이 없다. */
  maxSelections: number | null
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

export type RecruitAnswerValue = string | string[] | boolean

/** 질문 id → 답변. */
export type RecruitAnswers = Record<string, RecruitAnswerValue>

/** 제출한 답변. 양식이 바뀌어도 제출 당시의 질문 문구로 보인다. */
export type RecruitFormAnswer = {
  questionId: string
  type: RecruitQuestionType
  label: string
  value?: RecruitAnswerValue | null
}
