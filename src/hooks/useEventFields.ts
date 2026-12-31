'use client'

import { useCallback, useState, type ChangeEvent } from 'react'

import type { BoardForm } from '@/hooks/useBoardForm'
import {
  describeUploadError,
  requestPresignedUpload,
  uploadFileToS3,
  validateUploadSize
} from '@/services/board/uploadClient'
import type { EventBoardDetail, EventOrganizingTeam } from '@/types/board'

export interface UseEventFieldsOptions {
  /** 썸네일 업로드가 실패하면 미리보기를 지울지. */
  clearPreviewOnError: boolean
}

/** 행사 게시글에만 있는 칸(기간·주최 팀·썸네일)의 상태. */
export const useEventFields = (
  { apiClient, s3key, setErrorMessage }: BoardForm,
  { clearPreviewOnError }: UseEventFieldsOptions
) => {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [organizingTeam, setOrganizingTeam] = useState<EventOrganizingTeam | ''>('')
  // 새 썸네일을 올리지 않으면 보내지 않는다 — 서버는 thumbnailKey 가 null 이면 기존 값을 유지한다
  // (EventBoard.update()). 상세 응답이 thumbnailKey 를 안 주므로 수정 화면은 여기에 기댄다.
  const [thumbnailKey, setThumbnailKey] = useState<string | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null)
  const [thumbnailUploading, setThumbnailUploading] = useState(false)

  /** 수정 화면에서 기존 글로 칸을 채운다. */
  const fill = useCallback((detail: EventBoardDetail) => {
    setStartDate(detail.eventStartDate)
    setEndDate(detail.eventEndDate)
    setOrganizingTeam((detail.organizingTeam ?? '') as EventOrganizingTeam | '')
    setThumbnailPreview(detail.thumbnailUrl)
  }, [])

  const handleThumbnailSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const sizeError = validateUploadSize(file)
    if (sizeError) {
      setErrorMessage(sizeError)
      return
    }

    setErrorMessage(null)
    setThumbnailPreview(URL.createObjectURL(file))
    setThumbnailUploading(true)
    try {
      const { key, uploadUrl } = await requestPresignedUpload(apiClient, file, s3key)
      await uploadFileToS3(uploadUrl, file)
      setThumbnailKey(key)
    } catch (err) {
      setErrorMessage(describeUploadError(err))
      if (clearPreviewOnError) setThumbnailPreview(null)
    } finally {
      setThumbnailUploading(false)
    }
  }

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    organizingTeam,
    setOrganizingTeam,
    thumbnailKey,
    thumbnailPreview,
    thumbnailUploading,
    handleThumbnailSelect,
    fill
  }
}

export type EventFields = ReturnType<typeof useEventFields>
