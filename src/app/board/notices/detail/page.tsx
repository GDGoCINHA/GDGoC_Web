'use client'

import { BoardLoading, BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import { BackToListLink, MemberBoardDetailLayout } from '@/components/board/MemberBoardDetailLayout'
import { NoticeCategoryTag } from '@/components/board/NoticeCategoryTag'
import { useMemberBoardDetail } from '@/hooks/useMemberBoardDetail'
import { deleteNotice, fetchNoticeDetail } from '@/services/board/noticeClient'
import { hasAtLeast } from '@/utils/auth/role'

const LIST_PATH = '/board/notices/'

export default function NoticeBoardDetailPage() {
  const { user, isLoggedIn, detail, loading, notFound, error, deleting, handleDelete } =
    useMemberBoardDetail({
      listPath: LIST_PATH,
      // 미공개 글은 서버가 CORE 미만에게 404를 준다. CORE 이상은 자기 초안까지 열린다.
      fetchDetail: fetchNoticeDetail,
      deletePost: deleteNotice
    })

  // 로그인으로 보내는 사이 그려지는 한 프레임. "불러오는 중"으로 두면 실패로 오해한다.
  if (!isLoggedIn) return <BoardMessageScreen message="로그인이 필요한 게시판입니다." />
  if (loading) return <BoardLoading />

  if (notFound) {
    return (
      <BoardMessageScreen message="삭제되었거나 존재하지 않는 공지입니다.">
        <BackToListLink href={LIST_PATH} />
      </BoardMessageScreen>
    )
  }

  if (error || !detail) {
    return (
      <BoardMessageScreen message={error ?? '글을 불러오지 못했습니다.'} tone="error">
        <BackToListLink href={LIST_PATH} />
      </BoardMessageScreen>
    )
  }

  // 서버 규칙(NoticeBoardService.requireAuthorOrOrganizer)과 같은 조건이다.
  // 작성자라도 지금 운영진(CORE 이상)이 아니면 고칠 수 없다.
  const canManage =
    hasAtLeast(user, 'ORGANIZER') ||
    (hasAtLeast(user, 'CORE') && user?.id !== undefined && user.id === detail.authorId)

  return (
    <MemberBoardDetailLayout
      post={detail}
      listPath={LIST_PATH}
      canManage={canManage}
      deleting={deleting}
      onDelete={handleDelete}
      badges={
        <div className="flex items-center gap-2">
          <NoticeCategoryTag category={detail.category} />
          {!detail.isPublished && <span className="text-xs text-dusk-ink-800">임시저장</span>}
        </div>
      }
    />
  )
}
