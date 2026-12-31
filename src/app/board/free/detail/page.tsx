'use client'

import { BoardLoading, BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import { FreeBoardComments } from '@/components/board/FreeBoardComments'
import { BackToListLink, MemberBoardDetailLayout } from '@/components/board/MemberBoardDetailLayout'
import { useMemberBoardDetail } from '@/hooks/useMemberBoardDetail'
import { deleteFreePost, fetchFreeDetail } from '@/services/board/freeClient'
import { hasAtLeast } from '@/utils/auth/role'

const LIST_PATH = '/board/free/'

export default function FreeBoardDetailPage() {
  const { apiClient, user, isLoggedIn, detail, loading, notFound, error, deleting, handleDelete } =
    useMemberBoardDetail({
      listPath: LIST_PATH,
      fetchDetail: fetchFreeDetail,
      deletePost: deleteFreePost
    })

  // 로그인으로 보내는 사이 그려지는 한 프레임. "불러오는 중"으로 두면 실패로 오해한다.
  if (!isLoggedIn) return <BoardMessageScreen message="로그인이 필요한 게시판입니다." />
  if (loading) return <BoardLoading />

  if (notFound) {
    return (
      <BoardMessageScreen message="삭제되었거나 존재하지 않는 글입니다.">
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

  // 서버 규칙(FreeBoardService.requireAuthorOrOrganizer)과 같은 조건이다.
  const canManage =
    hasAtLeast(user, 'ORGANIZER') || (user?.id !== undefined && user.id === detail.authorId)

  return (
    <MemberBoardDetailLayout
      post={detail}
      listPath={LIST_PATH}
      canManage={canManage}
      deleting={deleting}
      onDelete={handleDelete}
    >
      <FreeBoardComments postId={detail.id} apiClient={apiClient} />
    </MemberBoardDetailLayout>
  )
}
