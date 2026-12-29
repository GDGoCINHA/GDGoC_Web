import type {
  RecruitAnswers,
  RecruitAnswerValue,
  RecruitFormAnswer,
  RecruitQuestion,
  RecruitQuestionType
} from '@/types/recruitForm'

export const TEXT_TYPES: RecruitQuestionType[] = ['SHORT_TEXT', 'LONG_TEXT']
export const CHOICE_TYPES: RecruitQuestionType[] = ['SINGLE_CHOICE', 'MULTI_CHOICE', 'DROPDOWN']

const isEmptyAnswer = (value?: RecruitAnswerValue): boolean =>
  value === undefined ||
  (typeof value === 'string' && !value.trim()) ||
  (Array.isArray(value) && value.length === 0)

/**
 * 답변에 문제가 있으면 안내 문구를 준다.
 *
 * 글자 수와 최대 선택 수는 입력칸이 넘치지 않게 막으므로 여기서는 빠진 답만 본다.
 * 실제 차단은 서버(`RecruitAnswerValidator`)가 한다.
 */
export const findAnswerError = (
  question: RecruitQuestion,
  value?: RecruitAnswerValue
): string | undefined => {
  if (!question.required) return undefined
  if (question.type === 'AGREEMENT') return value === true ? undefined : '동의가 필요합니다.'
  if (!isEmptyAnswer(value)) return undefined
  return CHOICE_TYPES.includes(question.type) || question.type === 'DATE'
    ? '필수 선택 사항입니다.'
    : '필수 입력 사항입니다.'
}

/** 질문 id → 안내 문구. 문제가 없는 질문은 담지 않는다. */
export const findAnswerErrors = (
  questions: RecruitQuestion[],
  answers: RecruitAnswers
): Record<string, string> => {
  const errors: Record<string, string> = {}
  questions.forEach((question) => {
    const error = findAnswerError(question, answers[question.id])
    if (error) errors[question.id] = error
  })
  return errors
}

const keepAnswer = (
  question: RecruitQuestion,
  value: RecruitAnswerValue
): RecruitAnswerValue | undefined => {
  const options = question.options ?? []
  switch (question.type) {
    case 'MULTI_CHOICE':
      return Array.isArray(value)
        ? value
            .filter((item) => options.includes(item))
            .slice(0, question.maxSelections ?? options.length)
        : undefined
    case 'SINGLE_CHOICE':
    case 'DROPDOWN':
      return typeof value === 'string' && options.includes(value) ? value : undefined
    case 'AGREEMENT':
      return typeof value === 'boolean' ? value : undefined
    default:
      return typeof value === 'string' ? value : undefined
  }
}

/**
 * 지금 양식에 맞는 답변만 남긴다. 작성하는 사이 양식이 바뀌면 사라진 질문이나 선택지의 답이
 * 남아 있을 수 있고, 그대로 보내면 서버가 계속 거절한다.
 */
export const pickAnswers = (
  questions: RecruitQuestion[],
  answers: RecruitAnswers
): RecruitAnswers => {
  const picked: RecruitAnswers = {}
  questions.forEach((question) => {
    const value = answers[question.id]
    if (value === undefined) return
    const kept = keepAnswer(question, value)
    if (kept !== undefined && !isEmptyAnswer(kept)) picked[question.id] = kept
  })
  return picked
}

/** 제출한 답변을 글자로 바꾼다. */
export const formatFormAnswer = ({ value }: RecruitFormAnswer): string => {
  if (value === true) return '동의함'
  if (value === false) return '동의하지 않음'
  if (value === null || value === undefined || isEmptyAnswer(value)) return '-'
  return Array.isArray(value) ? value.join(', ') : value
}
