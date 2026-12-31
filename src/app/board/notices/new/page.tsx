'use client'

import { useState } from 'react'

import { BoardFormLayout } from '@/components/board/BoardFormLayout'
import { BoardWriteDenied } from '@/components/board/BoardWriteDenied'
import { NoticeCategoryField, NoticePublishField } from '@/components/board/NoticeFormFields'
import { useAuth } from '@/hooks/useAuth'
import { useBoardForm } from '@/hooks/useBoardForm'
import { createNotice } from '@/services/board/noticeClient'
import type { NoticeCategory } from '@/types/notice'
import { hasAtLeast } from '@/utils/auth/role'

export default function NoticeBoardNewPage() {
  const { user } = useAuth()
  const form = useBoardForm('boardNotice')
  const [category, setCategory] = useState<NoticeCategory | ''>('')
  const [isPublished, setIsPublished] = useState(true)

  const handleSubmit = () => {
    if (!form.hasTitleAndContent || !category) {
      form.setErrorMessage('필수 항목을 모두 입력해 주세요.')
      return
    }

    void form.submit({
      save: (values) => createNotice(form.apiClient, { ...values, category, isPublished }),
      detailPath: '/board/notices/detail',
      successMessage: '글을 등록했습니다.',
      failureMessage: '등록에 실패했습니다.'
    })
  }

  if (!hasAtLeast(user, 'CORE')) return <BoardWriteDenied isLoggedIn={Boolean(user)} />

  return (
    <BoardFormLayout
      form={form}
      heading="공지사항 작성"
      listHref="/board/notices/"
      cancelHref="/board/notices/"
      submitLabel="등록"
      submittingLabel="등록 중..."
      onSubmit={handleSubmit}
      afterContent={
        <NoticePublishField
          checked={isPublished}
          onChange={setIsPublished}
          label="즉시 공개 (해제하면 임시저장)"
        />
      }
    >
      <NoticeCategoryField value={category} onChange={setCategory} />
    </BoardFormLayout>
  )
}
