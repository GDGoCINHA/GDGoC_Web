'use client'

import type { BoardListColumn } from '@/components/board/BoardList'
import { BoardTrashScreen } from '@/components/board/BoardTrashScreen'
import { useAuth } from '@/hooks/useAuth'
import { fetchDeletedEvents, restoreEvent } from '@/services/board/boardClient'
import type { DeletedEventBoardSummary } from '@/types/board'
import { hasAtLeast } from '@/utils/auth/role'
import { formatDate } from '@/utils/formatDate'

const COLUMNS: BoardListColumn<DeletedEventBoardSummary>[] = [
  { key: 'title', header: '제목', primary: true, render: (item) => item.title },
  {
    key: 'team',
    header: '주최',
    render: (item) => item.organizingTeam ?? '-',
    className: 'w-28'
  },
  {
    key: 'period',
    header: '기간',
    render: (item) => `${formatDate(item.eventStartDate)} ~ ${formatDate(item.eventEndDate)}`,
    className: 'w-56'
  }
]

export default function EventBoardTrashPage() {
  const { user } = useAuth()

  return (
    <BoardTrashScreen
      title="행사게시판 휴지통"
      listHref="/board/events/"
      canOpen={hasAtLeast(user, 'CORE')}
      deniedMessage="접근 권한이 없습니다."
      // 공지·자유가 '본인 글만'인 것과 달리 행사는 팀 기준이다 (requireTeamAccess).
      scopeNotice="소속 팀이 주최한 행사만 보입니다."
      pageSize={12}
      columns={COLUMNS}
      fetchDeleted={fetchDeletedEvents}
      restore={restoreEvent}
    />
  )
}
