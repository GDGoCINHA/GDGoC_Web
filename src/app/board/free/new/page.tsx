'use client'

import { BoardFormLayout } from '@/components/board/BoardFormLayout'
import { BoardWriteDenied } from '@/components/board/BoardWriteDenied'
import { useAuth } from '@/hooks/useAuth'
import { useBoardForm } from '@/hooks/useBoardForm'
import { createFreePost } from '@/services/board/freeClient'
import { hasAtLeast } from '@/utils/auth/role'

export default function FreeBoardNewPage() {
  const { user } = useAuth()
  const form = useBoardForm('boardFree')

  const handleSubmit = () => {
    if (!form.hasTitleAndContent) {
      form.setErrorMessage('필수 항목을 모두 입력해 주세요.')
      return
    }

    void form.submit({
      save: (values) => createFreePost(form.apiClient, values),
      detailPath: '/board/free/detail',
      successMessage: '글을 등록했습니다.',
      failureMessage: '등록에 실패했습니다.'
    })
  }

  // 공지·행사가 CORE 이상인 것과 다르다. 자유게시판은 회원이면 누구나 쓴다.
  if (!hasAtLeast(user, 'MEMBER')) return <BoardWriteDenied isLoggedIn={Boolean(user)} />

  return (
    <BoardFormLayout
      form={form}
      heading="자유게시판 작성"
      listHref="/board/free/"
      cancelHref="/board/free/"
      submitLabel="등록"
      submittingLabel="등록 중..."
      onSubmit={handleSubmit}
    />
  )
}
