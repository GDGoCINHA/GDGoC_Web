import { trimLines, trimToNull } from '@/components/admin/recruit/fields'
import type { RecruitType } from '@/types/landing.admin'
import type {
  RecruitForm,
  RecruitQuestion,
  RecruitQuestionType,
  RecruitScale,
  RecruitTimeSlots
} from '@/types/recruitForm'
import { canAllowOther, listSlotTimes, needsSetting } from '@/utils/recruitForm'

export const QUESTION_TYPE_LABEL: Record<RecruitQuestionType, string> = {
  SHORT_TEXT: '단답형',
  LONG_TEXT: '장문형',
  LINK: '링크',
  SINGLE_CHOICE: '객관식 (하나 선택)',
  MULTI_CHOICE: '체크박스 (여러 개 선택)',
  DROPDOWN: '드롭다운',
  SINGLE_GRID: '객관식 표 (행마다 하나)',
  MULTI_GRID: '체크박스 표 (행마다 여러 개)',
  SCALE: '선형 배율',
  RATING: '별점',
  DATE: '날짜',
  TIME: '시간',
  INTERVIEW_TIME: '면접 가능 일시',
  FILE: '파일 업로드',
  AGREEMENT: '동의 체크'
}

/** 고를 수 있는 유형. 부원은 면접이 없어 면접 일시를 물을 수 없다. */
const ALL_QUESTION_TYPES = Object.keys(QUESTION_TYPE_LABEL) as RecruitQuestionType[]
const WITHOUT_INTERVIEW = ALL_QUESTION_TYPES.filter((type) => type !== 'INTERVIEW_TIME')

export const FORM_QUESTION_TYPES: Record<RecruitType, RecruitQuestionType[]> = {
  CORE: ALL_QUESTION_TYPES,
  MEMBER: WITHOUT_INTERVIEW
}

/** 면접 가능 일시는 팀과 상관없이 공통 질문에서 한 번만 묻는다. */
export const TEAM_QUESTION_TYPES = WITHOUT_INTERVIEW

const DEFAULT_MAX_LENGTH: Partial<Record<RecruitQuestionType, number>> = {
  SHORT_TEXT: 100,
  LONG_TEXT: 500
}
const DEFAULT_SCALE: RecruitScale = { min: 1, max: 5, minLabel: null, maxLabel: null }
const DEFAULT_TIME_SLOTS: RecruitTimeSlots = { start: '10:00', end: '22:00', minutes: 30 }

/** 답변을 잇는 열쇠라 한 번 정하면 바꾸지 않는다. */
const newQuestionId = () => `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const createQuestion = (): RecruitQuestion => ({
  id: newQuestionId(),
  type: 'LONG_TEXT',
  label: '',
  helpText: null,
  required: true,
  options: null,
  maxLength: DEFAULT_MAX_LENGTH.LONG_TEXT ?? null,
  maxSelections: null,
  allowOther: false,
  rows: null,
  scale: null,
  timeSlots: null,
  maxFiles: null
})

export const duplicateQuestion = (question: RecruitQuestion): RecruitQuestion => ({
  ...question,
  id: newQuestionId()
})

/** 유형을 바꾼다. 새 유형에서도 쓰는 설정은 남기고, 쓰지 않는 설정은 비운다. */
export const changeQuestionType = (
  question: RecruitQuestion,
  type: RecruitQuestionType
): RecruitQuestion => ({
  ...question,
  type,
  options: needsSetting(type, 'options') ? (question.options ?? ['']) : null,
  rows: needsSetting(type, 'rows') ? (question.rows ?? ['']) : null,
  maxLength: needsSetting(type, 'maxLength')
    ? (question.maxLength ?? DEFAULT_MAX_LENGTH[type] ?? null)
    : null,
  scale: needsSetting(type, 'scale')
    ? { ...(question.scale ?? DEFAULT_SCALE), ...(type === 'RATING' ? { min: 1 } : {}) }
    : null,
  timeSlots: needsSetting(type, 'timeSlots') ? (question.timeSlots ?? DEFAULT_TIME_SLOTS) : null,
  maxFiles: needsSetting(type, 'maxFiles') ? (question.maxFiles ?? 1) : null,
  allowOther: canAllowOther(type) && question.allowOther,
  maxSelections: type === 'MULTI_CHOICE' ? question.maxSelections : null
})

/** 저장하기 전에 빈 선택지와 빈 줄을 지운다. */
export const cleanQuestions = (questions: RecruitQuestion[]): RecruitQuestion[] =>
  questions.map((question) => ({
    ...question,
    label: question.label.trim(),
    helpText: trimToNull(question.helpText),
    options: question.options ? trimLines(question.options) : null,
    rows: question.rows ? trimLines(question.rows) : null,
    scale: question.scale
      ? {
          ...question.scale,
          minLabel: trimToNull(question.scale.minLabel),
          maxLabel: trimToNull(question.scale.maxLabel)
        }
      : null
  }))

export const cleanForm = (form: RecruitForm): RecruitForm => ({
  introNotes: trimLines(form.introNotes),
  attachmentNote: trimToNull(form.attachmentNote),
  questions: cleanQuestions(form.questions),
  privacy: form.privacy.map((row) => ({ ...row, purposes: trimLines(row.purposes) }))
})

const hasDuplicates = (items: string[]) => new Set(items).size !== items.length

const describeProblem = (question: RecruitQuestion): string | null => {
  const { type, maxSelections, allowOther, timeSlots } = question
  const options = question.options ?? []
  const rows = question.rows ?? []
  const isGrid = needsSetting(type, 'rows')

  if (!question.label) return '질문을 입력해 주세요.'
  if (needsSetting(type, 'maxLength') && !question.maxLength) return '최대 글자 수를 입력해 주세요.'
  if (needsSetting(type, 'options') && options.length === 0) {
    return isGrid ? '열을 하나 이상 만들어 주세요.' : '선택지를 하나 이상 만들어 주세요.'
  }
  if (isGrid && rows.length === 0) return '행을 하나 이상 만들어 주세요.'
  if (hasDuplicates(options)) return `같은 ${isGrid ? '열이' : '선택지가'} 두 개 이상 있습니다.`
  if (hasDuplicates(rows)) return '같은 행이 두 개 이상 있습니다.'
  if (allowOther && options.includes('기타')) {
    return '「기타」 직접 입력을 켰으니 선택지의 「기타」는 지워 주세요.'
  }
  if (maxSelections && maxSelections > options.length + (allowOther ? 1 : 0)) {
    return '최대 선택 수가 선택지보다 많습니다.'
  }
  if (timeSlots && listSlotTimes(timeSlots).length === 0) {
    return '시작과 종료 사이를 시간 간격으로 나눌 수 없습니다.'
  }
  return null
}

/** 저장할 수 없는 첫 질문을 찾는다. 서버도 같은 규칙으로 거절한다. */
export const findQuestionProblem = (
  questions: RecruitQuestion[]
): { id: string; message: string } | null => {
  for (const [index, question] of questions.entries()) {
    const problem = describeProblem(question)
    if (problem) return { id: question.id, message: `${index + 1}번 질문: ${problem}` }
  }
  return null
}
