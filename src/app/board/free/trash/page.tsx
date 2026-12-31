'use client'

import type { BoardListColumn } from '@/components/board/BoardList'
import { BoardTrashScreen } from '@/components/board/BoardTrashScreen'
import { useAuth } from '@/hooks/useAuth'
import { fetchDeletedFreePosts, restoreFreePost } from '@/services/board/freeClient'
import type { DeletedFreeBoardSummary } from '@/types/free'

const COLUMNS: BoardListColumn<DeletedFreeBoardSummary>[] = [
  { key: 'title', header: '제목', primary: true, render: (item) => item.title },
  { key: 'author', header: '작성자', render: (item) => item.authorName, className: 'w-32' }
]

export default function FreeBoardTrashPage() {
  const { user } = useAuth()

  return (
    <BoardTrashScreen
      title="자유게시판 휴지통"
      listHref="/board/free/"
      // 공지·행사와 달리 로그인만 하면 열린다. 학기가 바뀌어 GUEST 가 된 작성자도 자기 글은 되살린다.
      canOpen={Boolean(user)}
      deniedMessage="로그인이 필요합니다."
      scopeNotice="본인이 삭제한 글만 보입니다."
      pageSize={15}
      columns={COLUMNS}
      fetchDeleted={fetchDeletedFreePosts}
      restore={restoreFreePost}
    />
  )
}
