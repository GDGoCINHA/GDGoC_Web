import { trimLines, trimToNull } from '@/components/admin/recruit/fields'
import type { RecruitForm, RecruitQuestion, RecruitQuestionType } from '@/types/recruitForm'
import { CHOICE_TYPES, TEXT_TYPES } from '@/utils/recruitForm'

export const QUESTION_TYPE_LABEL: Record<RecruitQuestionType, string> = {
  SHORT_TEXT: '단답형',
  LONG_TEXT: '장문형',
  SINGLE_CHOICE: '객관식 (하나 선택)',
  MULTI_CHOICE: '체크박스 (여러 개 선택)',
  DROPDOWN: '드롭다운',
  DATE: '날짜',
  AGREEMENT: '동의 체크'
}

const DEFAULT_MAX_LENGTH: Partial<Record<RecruitQuestionType, number>> = {
  SHORT_TEXT: 100,
  LONG_TEXT: 500
}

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
  maxSelections: null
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
  options: CHOICE_TYPES.includes(type) ? (question.options ?? ['']) : null,
  maxLength: TEXT_TYPES.includes(type)
    ? (question.maxLength ?? DEFAULT_MAX_LENGTH[type] ?? null)
    : null,
  maxSelections: type === 'MULTI_CHOICE' ? question.maxSelections : null
})

/** 저장하기 전에 빈 선택지와 빈 줄을 지운다. */
export const cleanForm = (form: RecruitForm): RecruitForm => ({
  introNotes: trimLines(form.introNotes),
  attachmentNote: trimToNull(form.attachmentNote),
  questions: form.questions.map((question) => ({
    ...question,
    label: question.label.trim(),
    helpText: trimToNull(question.helpText),
    options: question.options ? trimLines(question.options) : null
  })),
  privacy: form.privacy.map((row) => ({ ...row, purposes: trimLines(row.purposes) }))
})

/** 저장할 수 없는 첫 질문을 찾는다. 서버도 같은 규칙으로 거절한다. */
export const findQuestionProblem = (
  questions: RecruitQuestion[]
): { id: string; message: string } | null => {
  for (const [index, question] of questions.entries()) {
    const fail = (message: string) => ({
      id: question.id,
      message: `${index + 1}번 질문: ${message}`
    })
    const options = question.options ?? []
    if (!question.label) return fail('질문을 입력해 주세요.')
    if (TEXT_TYPES.includes(question.type) && !question.maxLength) {
      return fail('최대 글자 수를 입력해 주세요.')
    }
    if (CHOICE_TYPES.includes(question.type)) {
      if (options.length === 0) return fail('선택지를 하나 이상 만들어 주세요.')
      if (new Set(options).size !== options.length)
        return fail('같은 선택지가 두 개 이상 있습니다.')
      if (question.maxSelections && question.maxSelections > options.length) {
        return fail('최대 선택 수가 선택지보다 많습니다.')
      }
    }
  }
  return null
}
