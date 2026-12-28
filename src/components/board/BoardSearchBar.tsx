'use client'

import { Search } from 'lucide-react'
import { GdgDropdown } from '@/components/ui/design-system/GdgDropdown'
import type { BoardSearchType } from '@/types/board'

export interface BoardSearchOption {
  id: string
  label: string
}

// 게시판 종류를 모르는 공용 컴포넌트다. 공지·자유도 그대로 쓴다.
export interface BoardSearchBarProps {
  searchType: BoardSearchType
  totalCount?: number
  keyword: string
  searchTypeOptions: BoardSearchOption[]
  onSearchTypeChange: (type: BoardSearchType) => void
  onKeywordChange: (keyword: string) => void
  onSubmit: () => void
}

export function BoardSearchBar({
  searchType,
  keyword,
  searchTypeOptions,
  onSearchTypeChange,
  onKeywordChange,
  onSubmit,
  totalCount
}: BoardSearchBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[15px] tabular-nums text-gray-700" role="status">
        {typeof totalCount === 'number' && (
          <>
            총{' '}
            <strong className="font-semibold text-white">
              {totalCount.toLocaleString('ko-KR')}
            </strong>
            개
          </>
        )}
      </p>
      <form
        role="search"
        className="flex w-full max-w-[540px] gap-2 max-[720px]:max-w-none"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <GdgDropdown
          mode="select"
          ariaLabel="검색 조건"
          options={searchTypeOptions}
          value={searchType}
          onChange={(next) => onSearchTypeChange(next as BoardSearchType)}
        />
        <div className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-gray-300 pl-4 transition-colors focus-within:border-blue">
          <input
            type="search"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="검색어 입력"
            aria-label="검색어"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-600 mobile:text-base"
          />
          <button
            type="submit"
            aria-label="검색"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-gray-800 transition-colors hover:text-white"
          >
            <Search size={19} />
          </button>
        </div>
      </form>
    </div>
  )
}
