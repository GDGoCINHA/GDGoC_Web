'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { BoardFormLayout } from '@/components/board/BoardFormLayout'
import { BoardLoading, BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import { NoticeCategoryField, NoticePublishField } from '@/components/board/NoticeFormFields'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { useAuth } from '@/hooks/useAuth'
import { useBoardForm } from '@/hooks/useBoardForm'
import { fetchNoticeDetail, updateNotice } from '@/services/board/noticeClient'
import type { NoticeCategory } from '@/types/notice'
import { hasAtLeast } from '@/utils/auth/role'

export default function NoticeBoardEditPage() {
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const form = useBoardForm('boardNotice')
  const { apiClient, fill } = form

  const idParam = searchParams.get('id')
  const id = idParam ? Number(idParam) : NaN

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [category, setCategory] = useState<NoticeCategory | ''>('')
  const [isPublished, setIsPublished] = useState(true)

  // 자유게시판과 달리 작성자라도 지금 운영진이 아니면 고칠 수 없다.
  const canManage = hasAtLeast(user, 'CORE')
  // 남의 글이면 서버가 403 을 줄 것을 미리 알아내 폼 대신 안내를 띄운다.
  const [forbidden, setForbidden] = useState(false)

  useEffect(() => {
    if (!canManage) return
    if (!Number.isFinite(id)) {
      setLoading(false)
      setLoadError('잘못된 접근입니다.')
      return
    }

    let alive = true
    // 임시저장 글을 수정하려면 토큰이 필요하다 — 서버가 미공개 글을 CORE 미만에게 404로 숨긴다.
    fetchNoticeDetail(id, apiClient)
      .then((detail) => {
        if (!alive) return

        // 서버 규칙(NoticeBoardService.requireAuthorOrOrganizer)과 같은 조건이다.
        // CORE 라고 남의 공지를 고칠 수 있는 것이 아니다.
        const allowed =
          hasAtLeast(user, 'ORGANIZER') || (user?.id !== undefined && user.id === detail.authorId)
        if (!allowed) {
          setForbidden(true)
          return
        }

        fill(detail)
        setCategory(detail.category)
        setIsPublished(detail.isPublished)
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
  }, [apiClient, canManage, fill, id, user?.id, user?.userRole, user?.admin])

  const handleSubmit = () => {
    if (!Number.isFinite(id)) return
    if (!form.hasTitleAndContent || !category) {
      form.setErrorMessage('필수 항목을 모두 입력해 주세요.')
      return
    }

    void form.submit({
      // 전 필드를 보낸다. attachments는 null이 아니면 서버가 통째로 교체하므로
      // (NoticeBoardService.updateNotice) 화면의 최종 상태가 곧 저장 결과다.
      save: async (values) => {
        await updateNotice(apiClient, id, { ...values, category, isPublished })
        return id
      },
      detailPath: '/board/notices/detail',
      successMessage: '글을 저장했습니다.',
      failureMessage: '수정에 실패했습니다.'
    })
  }

  if (!canManage) return <ForbiddenScreen description="수정 권한이 없습니다." />
  if (loading) return <BoardLoading />
  if (forbidden) return <ForbiddenScreen description="본인이 쓴 공지만 수정할 수 있습니다." />
  if (loadError) return <BoardMessageScreen message={loadError} tone="error" />

  return (
    <BoardFormLayout
      form={form}
      heading="공지사항 수정"
      listHref="/board/notices/"
      cancelHref={`/board/notices/detail?id=${id}`}
      submitLabel="저장"
      submittingLabel="저장 중..."
      onSubmit={handleSubmit}
      afterContent={
        // 공개 중인 공지를 임시저장으로 되돌려도 상단 고정은 자동으로 풀리지 않는다.
        // 백엔드는 고정 '저장 시점'에만 미공개를 거부하고(PinnedNoticeService.replacePinned),
        // 이미 고정된 글이 나중에 미공개로 바뀌는 경로는 막지 않는다. 프론트가 할 수 있는
        // 일이 없어 관측한 사실로만 남긴다.
        <NoticePublishField
          checked={isPublished}
          onChange={setIsPublished}
          label="공개 (해제하면 임시저장)"
        />
      }
    >
      <NoticeCategoryField value={category} onChange={setCategory} />
    </BoardFormLayout>
  )
}
