'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { BoardFormLayout } from '@/components/board/BoardFormLayout'
import { BoardLoading, BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import { EventFormFields } from '@/components/board/EventFormFields'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { useAuth } from '@/hooks/useAuth'
import { useBoardForm } from '@/hooks/useBoardForm'
import { useEventFields } from '@/hooks/useEventFields'
import { fetchEventDetail, updateEvent } from '@/services/board/boardClient'
import { hasAtLeast } from '@/utils/auth/role'

export default function EventBoardEditPage() {
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const form = useBoardForm('boardEvent')
  const fields = useEventFields(form, { clearPreviewOnError: false })
  const { fill: fillCommon } = form
  const { fill: fillEvent } = fields

  const idParam = searchParams.get('id')
  const id = idParam ? Number(idParam) : NaN

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  // 다른 팀 행사면 서버가 403 을 줄 것을 미리 알아내 폼 대신 안내를 띄운다.
  const [forbidden, setForbidden] = useState(false)

  useEffect(() => {
    if (!Number.isFinite(id)) {
      setLoading(false)
      setLoadError('잘못된 접근입니다.')
      return
    }

    let alive = true
    fetchEventDetail(id)
      .then((detail) => {
        if (!alive) return

        // 서버 규칙(EventBoardService.requireTeamAccess)과 같은 조건이다.
        // CORE 라고 다른 팀 행사를 고칠 수 있는 것이 아니다.
        const allowed =
          hasAtLeast(user, 'ORGANIZER') ||
          (user?.team != null && user.team === detail.organizingTeam)
        if (!allowed) {
          setForbidden(true)
          return
        }

        fillCommon(detail)
        fillEvent(detail)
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
  }, [fillCommon, fillEvent, id, user?.team, user?.userRole, user?.admin])

  const handleSubmit = () => {
    if (!Number.isFinite(id)) return
    const { startDate, endDate, organizingTeam, thumbnailKey } = fields
    if (!form.hasTitleAndContent || !startDate || !endDate || !organizingTeam) {
      form.setErrorMessage('필수 항목을 모두 입력해 주세요.')
      return
    }

    void form.submit({
      save: async (values) => {
        await updateEvent(form.apiClient, id, {
          ...values,
          eventStartDate: startDate,
          eventEndDate: endDate,
          organizingTeam,
          thumbnailKey: thumbnailKey ?? undefined,
          // 작성 화면과 같은 이유로 공개 선택지를 두지 않는다. true 로 보내므로 예전에 비공개로
          // 저장돼 목록에서 사라진 글도 한 번 저장하면 다시 드러난다.
          isPublished: true
        })
        return id
      },
      detailPath: '/board/events/detail',
      successMessage: '글을 저장했습니다.',
      failureMessage: '수정에 실패했습니다.'
    })
  }

  if (!hasAtLeast(user, 'CORE')) return <ForbiddenScreen description="수정 권한이 없습니다." />
  if (forbidden) return <ForbiddenScreen description="주최 팀만 수정할 수 있습니다." />
  if (loading) return <BoardLoading />
  if (loadError) return <BoardMessageScreen message={loadError} tone="error" />

  return (
    <BoardFormLayout
      form={form}
      heading="행사 게시글 수정"
      listHref="/board/events/"
      cancelHref={`/board/events/detail?id=${id}`}
      submitLabel="저장"
      submittingLabel="저장 중..."
      onSubmit={handleSubmit}
      contentRows={12}
    >
      <EventFormFields fields={fields} thumbnailLabel="이미지 변경" />
    </BoardFormLayout>
  )
}
