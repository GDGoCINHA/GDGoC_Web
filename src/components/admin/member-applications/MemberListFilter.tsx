'use client'

import {
  ADMIN_OPTION,
  ADMIN_PILL,
  ADMIN_PILL_SELECT,
  ADMIN_SEARCH_FIELD,
  ADMIN_SEARCH_INPUT
} from '@/components/admin/dashboard/adminStyles'
import type { SemesterCode } from '@/types/semester'
import { formatSemesterLabel, semestersUpTo } from '@/utils/semester'

/** 지원 학기에서 '전체'를 고른 값. */
export const ALL_SEMESTERS = 'ALL'

export interface MemberListFilterProps {
  searchInput: string
  onSearchInputChange: (value: string) => void
  onSearch: () => void
  /** 현재 학기를 받기 전에는 null 이고 고를 수 없다. */
  semester: string | null
  currentSemester: SemesterCode | null
  onSemesterChange: (semester: string) => void
}

/** 멤버 명단과 지원서 목록의 이름 검색·지원 학기 조건. */
export function MemberListFilter({
  searchInput,
  onSearchInputChange,
  onSearch,
  semester,
  currentSemester,
  onSemesterChange
}: MemberListFilterProps) {
  return (
    <div data-admin-reveal className="mt-3 flex flex-wrap items-center gap-2.5">
      <label className={ADMIN_SEARCH_FIELD}>
        <span aria-hidden="true" className="text-[14px] text-admin-ink-dim">
          ⌕
        </span>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => onSearchInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSearch()
          }}
          onBlur={onSearch}
          placeholder="이름 검색"
          className={ADMIN_SEARCH_INPUT}
        />
      </label>

      <label className={ADMIN_PILL}>
        <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">지원 학기</span>
        <select
          value={semester ?? ''}
          disabled={semester === null}
          onChange={(e) => onSemesterChange(e.target.value)}
          className={ADMIN_PILL_SELECT}
        >
          <option value={ALL_SEMESTERS} className={ADMIN_OPTION}>
            전체
          </option>
          {(currentSemester ? semestersUpTo(currentSemester) : []).map((option) => (
            <option key={option} value={option} className={ADMIN_OPTION}>
              {formatSemesterLabel(option)}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
