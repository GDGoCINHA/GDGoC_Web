'use client'

import { BoardFormLayout } from '@/components/board/BoardFormLayout'
import { BoardWriteDenied } from '@/components/board/BoardWriteDenied'
import { EventFormFields } from '@/components/board/EventFormFields'
import { useAuth } from '@/hooks/useAuth'
import { useBoardForm } from '@/hooks/useBoardForm'
import { useEventFields } from '@/hooks/useEventFields'
import { createEvent } from '@/services/board/boardClient'
import { hasAtLeast } from '@/utils/auth/role'

export default function EventBoardNewPage() {
  const { user } = useAuth()
  const form = useBoardForm('boardEvent')
  const fields = useEventFields(form, { clearPreviewOnError: true })

  const handleSubmit = () => {
    const { startDate, endDate, organizingTeam, thumbnailKey } = fields
    if (!form.hasTitleAndContent || !startDate || !endDate || !organizingTeam) {
      form.setErrorMessage('필수 항목을 모두 입력해 주세요.')
      return
    }

    void form.submit({
      save: (values) =>
        createEvent(form.apiClient, {
          ...values,
          eventStartDate: startDate,
          eventEndDate: endDate,
          organizingTeam,
          thumbnailKey: thumbnailKey ?? undefined,
          // 행사 목록 응답에 isPublished 가 없어 임시저장 뱃지를 띄울 수 없다. 비공개로 저장하면
          // 작성자도 목록에서 글을 찾지 못하므로 선택지를 없애고 항상 공개로 등록한다.
          isPublished: true
        }),
      detailPath: '/board/events/detail',
      successMessage: '글을 등록했습니다.',
      failureMessage: '등록에 실패했습니다.'
    })
  }

  if (!hasAtLeast(user, 'CORE')) return <BoardWriteDenied isLoggedIn={Boolean(user)} />

  return (
    <BoardFormLayout
      form={form}
      heading="행사 게시글 작성"
      listHref="/board/events/"
      cancelHref="/board/events/"
      submitLabel="등록"
      submittingLabel="등록 중..."
      onSubmit={handleSubmit}
      contentRows={12}
    >
      <EventFormFields fields={fields} thumbnailLabel="이미지 선택" />
    </BoardFormLayout>
  )
}
