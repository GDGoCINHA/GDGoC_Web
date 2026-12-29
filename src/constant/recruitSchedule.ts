/**
 * 모집 일정을 화면 문구로 바꾼다.
 *
 * 날짜는 전부 관리자 화면(`/dashboard/recruit/` 모집 일정 탭)에서 정한다. 여기에 기본 날짜를 두지
 * 않는다 — 비워 둔 칸에 지난 모집의 날짜가 보인다. 비어 있으면 `UNDECIDED_TEXT` 를 보인다.
 *
 * 실제 지원 가능 여부는 서버가 판정한다.
 */

/** 아직 정하지 않은 날짜 자리에 보이는 문구. */
export const UNDECIDED_TEXT = '추후 안내'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

/** ISO 문자열을 KST 기준으로 해석한다. 보는 사람의 시간대와 무관하다. */
function toKst(iso: string): Date {
  return new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000)
}

/** `2026. 8. 10.(월)` — 상세 일정 안내용. */
export function formatKoreanDate(iso: string): string {
  const d = toKst(iso)
  return `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.(${WEEKDAYS[d.getUTCDay()]})`
}

/**
 * `2026. 9. 8.(화) 23:59` — 시각까지 정해진 발표·마감용.
 *
 * 자정이면 시각을 붙이지 않는다. 관리자가 날짜만 정하고 시각은 신경 쓰지 않았을 때
 * `2026. 9. 13.(일) 00:00` 이 뜨면 그 시각에 뭔가 있는 것처럼 읽힌다.
 */
export function formatKoreanDateTime(iso: string): string {
  const d = toKst(iso)
  const hours = d.getUTCHours()
  const minutes = d.getUTCMinutes()
  if (hours === 0 && minutes === 0) return formatKoreanDate(iso)

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${formatKoreanDate(iso)} ${pad(hours)}:${pad(minutes)}`
}

/** `8. 10.(월)` — 연도를 뺀 축약형. 카드처럼 폭이 좁은 곳에 쓴다. */
export function formatKoreanDateShort(iso: string): string {
  const d = toKst(iso)
  return `${d.getUTCMonth() + 1}. ${d.getUTCDate()}.(${WEEKDAYS[d.getUTCDay()]})`
}

/** `2026. 8. 10.(월) - 2026. 8. 30.(일)` */
export function formatKoreanPeriod(openAt: string, closeAt: string): string {
  return `${formatKoreanDate(openAt)} - ${formatKoreanDate(closeAt)}`
}

/** 기간에 든 날짜를 `2026-08-10` 모양으로 모두 준다. 시작일과 마지막 날을 포함한다. */
export function listKoreanDates(openAt: string, closeAt: string): string[] {
  const last = toKst(closeAt).toISOString().slice(0, 10)
  const day = toKst(openAt)
  const dates: string[] = []
  while (day.toISOString().slice(0, 10) <= last) {
    dates.push(day.toISOString().slice(0, 10))
    day.setUTCDate(day.getUTCDate() + 1)
  }
  return dates
}

/** `2026. 8. 10.(월) - 2026. 8. 30.(일) 23:59` — 접수 기간. 마감은 자정이어도 시각을 보인다. */
export function formatApplicationPeriod(openAt: string, closeAt: string): string {
  const close = toKst(closeAt)
  const time = [close.getUTCHours(), close.getUTCMinutes()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  return `${formatKoreanPeriod(openAt, closeAt)} ${time}`
}

/** `8. 10.(월) ~ 8. 30.(일)` */
export function formatKoreanPeriodShort(openAt: string, closeAt: string): string {
  return `${formatKoreanDateShort(openAt)} ~ ${formatKoreanDateShort(closeAt)}`
}

/**
 * 서버가 내려주는 안내 일정. 관리자가 저장하지 않은 칸은 `null` 이다.
 *
 * 서버의 `RecruitScheduleNotice` 와 같은 모양이다 — **한쪽을 바꾸면 반대쪽도 같은 작업에서
 * 고쳐야 한다.** 지원 창구를 여닫는 `openAt`/`closeAt` 과 달리 이 값은 화면 문구일 뿐이라
 * 전부 비어 있어도 정상이다.
 */
export type RecruitScheduleNotice = {
  documentResultAt: string | null
  interviewOpenAt: string | null
  interviewCloseAt: string | null
  finalResultAt: string | null
  interviewNote: string | null
  meetingNote: string | null
  intensiveOpenAt: string | null
  intensiveCloseAt: string | null
}

/** 화면이 그대로 쓸 수 있게 다듬은 운영진 일정. 정하지 않은 날짜는 「추후 안내」다. */
export type CoreScheduleView = {
  /** `2026. 9. 8.(화) 23:59` */
  documentResult: string
  /** `2026. 9. 9.(수) - 2026. 9. 13.(일)` */
  interview: string
  /** `9. 9.(수) ~ 9. 13.(일)` */
  interviewShort: string
  /** `2026. 9. 13.(일)` */
  finalResult: string
  /** 앞의 `※` 는 붙어 있지 않다. 없으면 줄째 숨긴다. */
  interviewNote: string | null
  meetingNote: string | null
}

const formatOrUndecided = (iso?: string | null): string =>
  iso ? formatKoreanDateTime(iso) : UNDECIDED_TEXT

export function resolveCoreSchedule(notice?: RecruitScheduleNotice | null): CoreScheduleView {
  const { interviewOpenAt, interviewCloseAt } = notice ?? {}
  const hasInterview = interviewOpenAt && interviewCloseAt

  return {
    documentResult: formatOrUndecided(notice?.documentResultAt),
    interview: hasInterview
      ? formatKoreanPeriod(interviewOpenAt, interviewCloseAt)
      : UNDECIDED_TEXT,
    interviewShort: hasInterview
      ? formatKoreanPeriodShort(interviewOpenAt, interviewCloseAt)
      : UNDECIDED_TEXT,
    finalResult: formatOrUndecided(notice?.finalResultAt),
    interviewNote: notice?.interviewNote || null,
    meetingNote: notice?.meetingNote || null
  }
}
