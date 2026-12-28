import type { SemesterCode } from '@/types/semester'

const SEMESTER_PATTERN = /^Y(\d{2})_([12])$/

/** 서버가 아는 첫 학기. 이보다 앞을 조회하면 400 이 난다. */
const FIRST_SEMESTER: SemesterCode = 'Y21_2'

/** 'Y26_2' → '2026-2학기' */
export const formatSemesterLabel = (value?: string | null): string => {
  if (!value) return '-'
  const matched = SEMESTER_PATTERN.exec(value)
  return matched ? `20${matched[1]}-${matched[2]}학기` : value
}

/** 현재 학기부터 첫 학기까지, 최신순. 아직 오지 않은 학기는 고를 이유가 없어 뺀다. */
export const semestersUpTo = (current: SemesterCode): SemesterCode[] => {
  const matched = SEMESTER_PATTERN.exec(current)
  if (!matched) return [current]
  const result: SemesterCode[] = []
  let year = Number(matched[1])
  let term = Number(matched[2]) as 1 | 2
  for (;;) {
    const code: SemesterCode = `Y${year}_${term}`
    result.push(code)
    if (code === FIRST_SEMESTER || year < 21) return result
    if (term === 2) term = 1
    else {
      term = 2
      year -= 1
    }
  }
}

/** 코드는 글자 순서가 곧 시간 순서다. 현재 학기를 아직 모르면 지난 학기로 보지 않는다. */
export const isPastSemester = (
  semester: string | null | undefined,
  current: string | null | undefined
): boolean => !!semester && !!current && semester < current
