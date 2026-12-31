'use client'

import axios from 'axios'
import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'

import type { AttachmentDraft } from '@/components/board/AttachmentUploader'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { useContentImagePaste } from '@/hooks/useContentImagePaste'
import { toast } from '@/lib/toast'
import type { AttachmentEntry, AttachmentResponse } from '@/types/board'
import { toAttachmentDrafts, toAttachmentEntries } from '@/utils/board/attachmentDraft'

/**
 * 게시판별 업로드 위치. 백엔드 S3KeyType enum 의 '이름' 그대로다 (value 'board/notice' 가 아니다).
 * 요청 DTO 의 s3key 필드 타입이 S3KeyType 이라 jackson 이 enum 이름으로 역직렬화한다.
 */
export type BoardS3Key = 'boardEvent' | 'boardNotice' | 'boardFree'

/** 세 게시판의 저장 요청이 공통으로 갖는 값. */
export interface BoardFormValues {
  title: string
  content: string
  attachments: AttachmentEntry[]
}

export interface SubmitBoardFormOptions {
  /** 저장하고 글 id 를 돌려준다. */
  save: (values: BoardFormValues) => Promise<number>
  /** 상세 화면 경로. 뒤에 ?id= 가 붙는다. */
  detailPath: string
  successMessage: string
  /** 서버가 문구를 주지 않았을 때 보여줄 말. */
  failureMessage: string
}

/** 게시글 작성·수정 화면의 공통 상태. 게시판마다 다른 칸은 각 화면이 따로 갖는다. */
export const useBoardForm = (s3key: BoardS3Key) => {
  const router = useRouter()
  const { apiClient } = useAuthenticatedApi()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<AttachmentDraft[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { uploading: contentImageUploading, handlePaste: handleContentPaste } =
    useContentImagePaste({ apiClient, s3key, setContent, setErrorMessage })

  /** 수정 화면에서 기존 글로 칸을 채운다. */
  const fill = useCallback(
    (detail: { title: string; content: string; attachments: AttachmentResponse[] }) => {
      setTitle(detail.title)
      setContent(detail.content)
      setAttachments(toAttachmentDrafts(detail.attachments))
    },
    []
  )

  const submit = async ({
    save,
    detailPath,
    successMessage,
    failureMessage
  }: SubmitBoardFormOptions) => {
    setSubmitting(true)
    setErrorMessage(null)

    try {
      const id = await save({
        title: title.trim(),
        content,
        attachments: toAttachmentEntries(attachments)
      })
      toast.success(successMessage)
      router.push(`${detailPath}?id=${id}`)
    } catch (err) {
      if (axios.isAxiosError(err) && typeof err.response?.data?.message === 'string') {
        setErrorMessage(err.response.data.message)
      } else {
        setErrorMessage(failureMessage)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return {
    apiClient,
    s3key,
    title,
    setTitle,
    content,
    setContent,
    attachments,
    setAttachments,
    contentImageUploading,
    handleContentPaste,
    submitting,
    errorMessage,
    setErrorMessage,
    /** 모든 게시판의 필수 칸인 제목과 내용이 채워졌는지. */
    hasTitleAndContent: Boolean(title.trim() && content.trim()),
    fill,
    submit
  }
}

export type BoardForm = ReturnType<typeof useBoardForm>
