import { formatKoreanDateShort } from '@/constant/recruitSchedule'
import type {
  RecruitAnswers,
  RecruitAnswerValue,
  RecruitFormAnswer,
  RecruitGridAnswer,
  RecruitQuestion,
  RecruitQuestionType,
  RecruitTimeSlots,
  RecruitUploadedFile
} from '@/types/recruitForm'
import { toSafeExternalUrl } from '@/utils/safeUrl'

export type RecruitQuestionSetting =
  | 'maxLength'
  | 'options'
  | 'rows'
  | 'scale'
  | 'timeSlots'
  | 'maxFiles'

/** 유형에 필요한 설정. 서버 `RecruitQuestionType` 과 같아야 한다. */
const QUESTION_SETTINGS: Record<RecruitQuestionType, RecruitQuestionSetting[]> = {
  SHORT_TEXT: ['maxLength'],
  LONG_TEXT: ['maxLength'],
  LINK: [],
  SINGLE_CHOICE: ['options'],
  MULTI_CHOICE: ['options'],
  DROPDOWN: ['options'],
  SINGLE_GRID: ['options', 'rows'],
  MULTI_GRID: ['options', 'rows'],
  SCALE: ['scale'],
  RATING: ['scale'],
  DATE: [],
  TIME: [],
  INTERVIEW_TIME: ['timeSlots'],
  FILE: ['maxFiles'],
  AGREEMENT: []
}

export const needsSetting = (type: RecruitQuestionType, setting: RecruitQuestionSetting) =>
  QUESTION_SETTINGS[type].includes(setting)

/** 「기타」를 둘 수 있는 유형인지. */
export const canAllowOther = (type: RecruitQuestionType) =>
  type === 'SINGLE_CHOICE' || type === 'MULTI_CHOICE'

export const MAX_OTHER_LENGTH = 200

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** 시간 칸의 시작 시각을 모두 준다. 나눌 수 없는 설정이면 빈 목록이다. */
export const listSlotTimes = ({ start, end, minutes }: RecruitTimeSlots): string[] => {
  const from = toMinutes(start)
  const length = toMinutes(end) - from
  if (minutes <= 0 || length <= 0 || length % minutes !== 0) return []
  return Array.from({ length: length / minutes }, (_, index) => {
    const at = from + index * minutes
    return [Math.floor(at / 60), at % 60].map((part) => String(part).padStart(2, '0')).join(':')
  })
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

export const isGridAnswer = (value?: RecruitAnswerValue): value is RecruitGridAnswer =>
  typeof value === 'object' && !Array.isArray(value)

export const isFileAnswer = (value?: RecruitAnswerValue): value is RecruitUploadedFile[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'object')

const isEmptyAnswer = (value?: RecruitAnswerValue): boolean =>
  value === undefined ||
  (typeof value === 'string' && !value.trim()) ||
  (typeof value === 'object' && Object.keys(value).length === 0)

/**
 * 답변에 문제가 있으면 안내 문구를 준다.
 *
 * 입력칸이 이미 막는 것(글자 수, 최대 선택 수)은 여기서 보지 않는다. 실제 차단은
 * 서버(`RecruitAnswerValidator`)가 한다.
 *
 * @param interviewDates 면접 기간의 날짜. 비어 있으면 면접 일시를 고를 수 없으므로 묻지 않는다.
 */
export const findAnswerError = (
  question: RecruitQuestion,
  value: RecruitAnswerValue | undefined,
  interviewDates: string[]
): string | undefined => {
  const { type, required } = question
  if (type === 'LINK' && !isEmptyAnswer(value) && !toSafeExternalUrl(value)) {
    return 'http:// 또는 https:// 로 시작하는 주소를 입력해 주세요.'
  }
  if (!required) return undefined
  if (type === 'INTERVIEW_TIME' && interviewDates.length === 0) return undefined
  if (type === 'AGREEMENT') return value === true ? undefined : '동의가 필요합니다.'
  if (needsSetting(type, 'rows')) {
    const answered = isGridAnswer(value) ? Object.keys(value).length : 0
    return answered === question.rows?.length ? undefined : '모든 항목에 답해 주세요.'
  }
  if (!isEmptyAnswer(value)) return undefined
  if (type === 'FILE') return '파일을 올려 주세요.'
  return needsSetting(type, 'maxLength') || type === 'LINK'
    ? '필수 입력 사항입니다.'
    : '필수 선택 사항입니다.'
}

/** 질문 id → 안내 문구. 문제가 없는 질문은 담지 않는다. */
export const findAnswerErrors = (
  questions: RecruitQuestion[],
  answers: RecruitAnswers,
  interviewDates: string[]
): Record<string, string> => {
  const errors: Record<string, string> = {}
  questions.forEach((question) => {
    const error = findAnswerError(question, answers[question.id], interviewDates)
    if (error) errors[question.id] = error
  })
  return errors
}

/** 선택지에 있는 답과, 허용했다면 직접 적은 답 하나를 남긴다. */
const keepChoices = (question: RecruitQuestion, value: unknown): string[] => {
  if (!isStringArray(value)) return []
  const options = question.options ?? []
  const other = value.find((item) => !options.includes(item) && item.trim())
  const kept = value.filter((item) => options.includes(item))
  if (question.allowOther && other) kept.push(other.trim())
  return [...new Set(kept)].slice(0, question.maxSelections ?? undefined)
}

const keepAnswer = (
  question: RecruitQuestion,
  value: RecruitAnswerValue,
  interviewDates: string[]
): RecruitAnswerValue | undefined => {
  switch (question.type) {
    case 'MULTI_CHOICE':
      return keepChoices(question, value)
    case 'SINGLE_CHOICE':
    case 'DROPDOWN':
      return keepChoices(question, [value])[0]
    case 'SINGLE_GRID':
    case 'MULTI_GRID': {
      if (!isGridAnswer(value)) return undefined
      const kept: RecruitGridAnswer = {}
      question.rows?.forEach((row) => {
        const choices = keepChoices(question, [value[row] ?? []].flat())
        if (choices.length === 0) return
        kept[row] = question.type === 'MULTI_GRID' ? choices : choices[0]
      })
      return kept
    }
    case 'SCALE':
    case 'RATING': {
      const { min, max } = question.scale ?? { min: 0, max: -1 }
      return typeof value === 'number' && value >= min && value <= max ? value : undefined
    }
    case 'INTERVIEW_TIME': {
      const times = question.timeSlots ? listSlotTimes(question.timeSlots) : []
      return isStringArray(value)
        ? value.filter((item) => {
            const [date, time] = item.split('T')
            return interviewDates.includes(date) && times.includes(time)
          })
        : undefined
    }
    case 'FILE':
      return isFileAnswer(value) ? value.slice(0, question.maxFiles ?? undefined) : undefined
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
  answers: RecruitAnswers,
  interviewDates: string[]
): RecruitAnswers => {
  const picked: RecruitAnswers = {}
  questions.forEach((question) => {
    const value = answers[question.id]
    if (value === undefined) return
    const kept = keepAnswer(question, value, interviewDates)
    if (kept !== undefined && !isEmptyAnswer(kept)) picked[question.id] = kept
  })
  return picked
}

/** 서버로 보낼 모양. 파일은 올린 객체의 키만 보낸다. */
export const toAnswerPayload = (answers: RecruitAnswers): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(answers).map(([id, value]) => [
      id,
      isFileAnswer(value) ? value.map(({ key }) => key) : value
    ])
  )

/** `8. 10.(월)` */
export const formatInterviewDate = (date: string): string =>
  formatKoreanDateShort(`${date}T00:00:00+09:00`)

/** 날짜마다 한 줄로 고른 시작 시각을 모은다. */
const formatInterviewTimes = (slots: string[]): string => {
  const timesByDate = new Map<string, string[]>()
  slots.forEach((slot) => {
    const [date, time] = slot.split('T')
    timesByDate.set(date, [...(timesByDate.get(date) ?? []), time])
  })
  return [...timesByDate]
    .map(([date, times]) => `${formatInterviewDate(date)}  ${times.join(', ')}`)
    .join('\n')
}

/** 제출한 답변을 글자로 바꾼다. 파일과 링크는 `RecruitAnswerView` 가 따로 그린다. */
export const formatFormAnswer = ({ type, value }: RecruitFormAnswer): string => {
  if (value === true) return '동의함'
  if (value === false) return '동의하지 않음'
  if (typeof value === 'number') return `${value}점`
  if (!value || (typeof value === 'string' && !value.trim()) || value.length === 0) return '-'
  if (typeof value === 'string') return value
  if (isStringArray(value)) {
    return type === 'INTERVIEW_TIME' ? formatInterviewTimes(value) : value.join(', ')
  }
  return value
    .map((item) => ('row' in item ? `${item.row}: ${item.choices.join(', ')}` : item.name))
    .join('\n')
}
