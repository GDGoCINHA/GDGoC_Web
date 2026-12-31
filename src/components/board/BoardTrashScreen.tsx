'use client'

import type { AxiosInstance } from 'axios'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'

import { BoardList, type BoardListColumn } from '@/components/board/BoardList'
import { BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import { BoardPageHeader } from '@/components/board/BoardPageHeader'
import { BoardPagination } from '@/components/board/BoardPagination'
import { GdgSiteHeader } from '@/components/ui/design-system'
import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { toast } from '@/lib/toast'
import { readClubError } from '@/services/club/clubClient'
import type { PagedResult, PageMeta } from '@/utils/api/unwrapPaged'
import { hasAtLeast } from '@/utils/auth/role'
import { formatDate } from '@/utils/formatDate'

interface DeletedPost {
  id: number
  deletedAt: string
}

export interface BoardTrashScreenProps<T extends DeletedPost> {
  title: string
  /** 목록 경로. */
  listHref: string
  /** 서버와 같은 경계로 판정한 값. */
  canOpen: boolean
  /** 비로그인에게 보여줄 문구. */
  deniedMessage: string
  /** ORGANIZER 미만에게는 서버가 일부만 준다. 안 보인다고 없는 것이 아니라는 걸 알려준다. */
  scopeNotice: string
  pageSize: number
  /** 게시판별 열. 삭제일과 복원 버튼은 뒤에 붙는다. */
  columns: BoardListColumn<T>[]
  /** 다시 그려도 같은 함수여야 한다. 바뀔 때마다 목록을 다시 읽는다. */
  fetchDeleted: (
    params: { page: number; size: number },
    client: AxiosInstance
  ) => Promise<PagedResult<T>>
  restore: (client: AxiosInstance, id: number) => Promise<void>
}

/** 게시판 휴지통. 지운 글을 보고 되살린다. */
export function BoardTrashScreen<T extends DeletedPost>({
  title,
  listHref,
  canOpen,
  deniedMessage,
  scopeNotice,
  pageSize,
  columns,
  fetchDeleted,
  restore
}: BoardTrashScreenProps<T>) {
  const { user } = useAuth()
  const { apiClient } = useAuthenticatedApi()

  const [page, setPage] = useState(0)
  const [items, setItems] = useState<T[]>([])
  const [meta, setMeta] = useState<PageMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [restoringId, setRestoringId] = useState<number | null>(null)
  // 복원하면 그 행이 목록에서 빠져야 하므로 다시 읽는다.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!canOpen) return

    let alive = true
    setLoading(true)
    setError(null)

    fetchDeleted({ page, size: pageSize }, apiClient)
      .then((result) => {
        if (!alive) return
        setItems(result.items)
        setMeta(result.meta)
      })
      .catch((err) => {
        if (!alive) return
        if (isPermissionDenied(err)) setForbidden(true)
        else setError('휴지통을 불러오지 못했습니다.')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [apiClient, canOpen, fetchDeleted, page, pageSize, reloadKey])

  const handleRestore = useCallback(
    async (id: number) => {
      setRestoringId(id)
      try {
        await restore(apiClient, id)
        toast.success('글을 복원했습니다.')
        setReloadKey((key) => key + 1)
      } catch (err) {
        toast.error(readClubError(err, '복원에 실패했습니다.'))
      } finally {
        setRestoringId(null)
      }
    },
    [apiClient, restore]
  )

  const allColumns: BoardListColumn<T>[] = [
    ...columns,
    {
      key: 'deletedAt',
      header: '삭제일',
      render: (item) => formatDate(item.deletedAt),
      className: 'w-32'
    },
    {
      key: 'restore',
      header: '',
      className: 'w-24',
      render: (item) => (
        <button
          type="button"
          onClick={() => handleRestore(item.id)}
          disabled={restoringId !== null}
          aria-busy={restoringId === item.id}
          className="whitespace-nowrap rounded-full border border-[rgba(240,234,228,0.20)] px-4 py-1.5 text-[13px] text-dusk-ink-400 transition-colors hover:border-[rgba(240,234,228,0.5)] hover:text-dusk-ink-100 disabled:opacity-50"
        >
          {restoringId === item.id ? '복원 중' : '복원'}
        </button>
      )
    }
  ]

  if (forbidden) return <ForbiddenScreen />

  if (!canOpen) {
    // 비로그인은 권한 부족이 아니다. 정적 HTML 도 user 없이 그려지므로 403 화면이 깜빡이지 않게 가른다.
    if (user) return <ForbiddenScreen />
    return <BoardMessageScreen message={deniedMessage} />
  }

  return (
    <main className="min-h-screen">
      <GdgSiteHeader />
      <div className="mx-auto w-full max-w-[1120px] space-y-6 px-[clamp(20px,5vw,44px)] pb-24 pt-14">
        <BoardPageHeader title={title} totalCount={meta?.totalElements}>
          <Link href={listHref} className={DUSK_GHOST_BUTTON}>
            목록으로
          </Link>
        </BoardPageHeader>

        {!hasAtLeast(user, 'ORGANIZER') && (
          <p className="text-[13px] text-dusk-ink-700">{scopeNotice}</p>
        )}

        {error && <p className="text-sm text-signal-err">{error}</p>}

        {loading && (
          <p className="py-16 text-center text-[15px] text-dusk-ink-800">불러오는 중...</p>
        )}
        {!loading && !error && (
          <BoardList
            items={items}
            columns={allColumns}
            getRowKey={(item) => item.id}
            emptyMessage="휴지통이 비어 있습니다."
          />
        )}

        {meta && (
          <BoardPagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        )}
      </div>
    </main>
  )
}
