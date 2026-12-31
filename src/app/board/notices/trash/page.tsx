'use client'

import type { BoardListColumn } from '@/components/board/BoardList'
import { BoardTrashScreen } from '@/components/board/BoardTrashScreen'
import { NoticeCategoryTag } from '@/components/board/NoticeCategoryTag'
import { useAuth } from '@/hooks/useAuth'
import { fetchDeletedNotices, restoreNotice } from '@/services/board/noticeClient'
import type { DeletedNoticeSummary } from '@/types/notice'
import { hasAtLeast } from '@/utils/auth/role'

const COLUMNS: BoardListColumn<DeletedNoticeSummary>[] = [
  {
    key: 'category',
    header: '분류',
    render: (item) => <NoticeCategoryTag category={item.category} />,
    className: 'w-24'
  },
  { key: 'title', header: '제목', primary: true, render: (item) => item.title },
  { key: 'author', header: '작성자', render: (item) => item.authorName, className: 'w-32' }
]

export default function NoticeBoardTrashPage() {
  const { user } = useAuth()

  return (
    <BoardTrashScreen
      title="공지사항 휴지통"
      listHref="/board/notices/"
      canOpen={hasAtLeast(user, 'CORE')}
      deniedMessage="접근 권한이 없습니다."
      scopeNotice="본인이 삭제한 공지만 보입니다."
      pageSize={15}
      columns={COLUMNS}
      fetchDeleted={fetchDeletedNotices}
      restore={restoreNotice}
    />
  )
}
