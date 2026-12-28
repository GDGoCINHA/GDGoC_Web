'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'

import EventCards from '@/components/board/EventCards'
import { BoardPagination } from '@/components/board/BoardPagination'
import { BoardSearchBar } from '@/components/board/BoardSearchBar'
import { GdgSiteHeader } from '@/components/ui/design-system'
import { BoardPageHeader } from '@/components/board/BoardPageHeader'
import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import { BOARD_MENUS } from '@/components/board/boardMenus'
import { useAuth } from '@/hooks/useAuth'
import { fetchEventList } from '@/services/board/boardClient'
import type { EventBoardSummary, EventSearchType } from '@/types/board'
import type { PageMeta } from '@/utils/api/unwrapPaged'
import { hasAtLeast } from '@/utils/auth/role'

const SEARCH_TYPE_OPTIONS = [
  { id: 'TITLE_AND_CONTENT', label: '제목+내용' },
  { id: 'TITLE', label: '제목' },
  { id: 'CONTENT', label: '내용' },
  { id: 'AUTHOR', label: '작성자' }
]

export default function EventBoardListPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(0)
  const [searchType, setSearchType] = useState<EventSearchType>('TITLE_AND_CONTENT')
  const [keyword, setKeyword] = useState('')
  const [submittedKeyword, setSubmittedKeyword] = useState('')
  const [items, setItems] = useState<EventBoardSummary[]>([])
  const [meta, setMeta] = useState<PageMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    fetchEventList({ page, size: 12, searchType, keyword: submittedKeyword })
      .then(({ items: fetchedItems, meta: fetchedMeta }) => {
        if (!alive) return
        setItems(fetchedItems)
        setMeta(fetchedMeta)
      })
      .catch(() => {
        if (alive) setError('목록을 불러오지 못했습니다.')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [page, searchType, submittedKeyword])

  const handleSubmitSearch = useCallback(() => {
    setPage(0)
    setSubmittedKeyword(keyword)
  }, [keyword])

  const canWrite = hasAtLeast(user?.userRole, 'CORE')

  return (
    <main className="min-h-screen">
      <GdgSiteHeader
        menus={BOARD_MENUS}
        actionMenu={{
          label: user ? '내 정보' : '로그인',
          url: user ? '/profile/' : '/login?next=%2Fboard%2Fevents%2F'
        }}
      />
      <div className="gdg-page space-y-6 pb-24 pt-14 mobile:pt-8">
        <BoardPageHeader
          title="행사게시판"
          description="GDGoC INHA의 세미나와 해커톤, 교류 행사를 만나보세요."
        >
          {canWrite && (
            <Link href="/board/events/trash/" className={DUSK_GHOST_BUTTON}>
              휴지통
            </Link>
          )}
          {canWrite && (
            <Link href="/board/events/new/" className={DUSK_PRIMARY_BUTTON}>
              글쓰기
            </Link>
          )}
        </BoardPageHeader>

        <BoardSearchBar
          totalCount={meta?.totalElements}
          searchType={searchType}
          keyword={keyword}
          searchTypeOptions={SEARCH_TYPE_OPTIONS}
          onSearchTypeChange={(type) => {
            setSearchType(type)
            setPage(0)
          }}
          onKeywordChange={setKeyword}
          onSubmit={handleSubmitSearch}
        />

        {error && <p className="text-sm text-signal-err">{error}</p>}
        {loading && (
          <p className="py-16 text-center text-[15px] text-dusk-ink-800">불러오는 중...</p>
        )}
        {!loading && !error && <EventCards items={items} searching={Boolean(submittedKeyword)} />}

        {meta && (
          <BoardPagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        )}
      </div>
    </main>
  )
}
