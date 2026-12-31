'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { BoardFormLayout } from '@/components/board/BoardFormLayout'
import { BoardLoading, BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { useAuth } from '@/hooks/useAuth'
import { useBoardForm } from '@/hooks/useBoardForm'
import { fetchFreeDetail, updateFreePost } from '@/services/board/freeClient'
import { hasAtLeast } from '@/utils/auth/role'

export default function FreeBoardEditPage() {
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const form = useBoardForm('boardFree')
  const { apiClient, fill } = form

  const idParam = searchParams.get('id')
  const id = idParam ? Number(idParam) : NaN

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  // 남의 글이면 서버가 403을 줄 것을 미리 알아내 폼 대신 안내를 띄운다.
  const [forbidden, setForbidden] = useState(false)

  // 역할은 보지 않는다. 학기가 바뀌어 GUEST 가 된 작성자도 자기 글은 고칠 수 있다.
  const isLoggedIn = Boolean(user)

  useEffect(() => {
    if (!isLoggedIn) return
    if (!Number.isFinite(id)) {
      setLoading(false)
      setLoadError('잘못된 접근입니다.')
      return
    }

    let alive = true
    fetchFreeDetail(id, apiClient)
      .then((detail) => {
        if (!alive) return

        // 서버 규칙(FreeBoardService.requireAuthorOrOrganizer)과 같은 조건이다.
        // 상세 응답이 authorId를 주므로 저장을 눌러 403을 받기 전에 판정할 수 있다.
        const canManage =
          hasAtLeast(user, 'ORGANIZER') || (user?.id !== undefined && user.id === detail.authorId)
        if (!canManage) {
          setForbidden(true)
          return
        }

        fill(detail)
      })
      .catch(() => {
        if (alive) setLoadError('글을 불러오지 못했습니다.')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [apiClient, fill, id, isLoggedIn, user?.id, user?.userRole, user?.admin])

  const handleSubmit = () => {
    if (!Number.isFinite(id)) return
    if (!form.hasTitleAndContent) {
      form.setErrorMessage('필수 항목을 모두 입력해 주세요.')
      return
    }

    void form.submit({
      // 전 필드를 보낸다. attachments는 null이 아니면 서버가 통째로 교체하므로
      // (FreeBoardService.updatePost) 화면의 최종 상태가 곧 저장 결과다.
      save: async (values) => {
        await updateFreePost(apiClient, id, values)
        return id
      },
      detailPath: '/board/free/detail',
      successMessage: '글을 저장했습니다.',
      failureMessage: '수정에 실패했습니다.'
    })
  }

  if (!isLoggedIn) return <BoardMessageScreen message="로그인이 필요합니다." />
  if (loading) return <BoardLoading />
  if (forbidden) return <ForbiddenScreen description="본인이 쓴 글만 수정할 수 있습니다." />
  if (loadError) return <BoardMessageScreen message={loadError} tone="error" />

  return (
    <BoardFormLayout
      form={form}
      heading="자유게시판 수정"
      listHref="/board/free/"
      cancelHref={`/board/free/detail?id=${id}`}
      submitLabel="저장"
      submittingLabel="저장 중..."
      onSubmit={handleSubmit}
    />
  )
}
