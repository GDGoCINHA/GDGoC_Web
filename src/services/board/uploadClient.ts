import axios, { type AxiosInstance } from 'axios'

const unwrapOnce = <T>(payload: unknown): T => (payload as { data: T }).data

/** 서버 ResourceService.MAX_FILE_SIZE 와 같은 값. 넘으면 presigned 요청이 413 이다. */
export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024

/** 업로드 가능한 크기면 null, 아니면 사용자에게 보여줄 사유. 서버 왕복 전에 거른다. */
export const validateUploadSize = (file: File): string | null =>
  file.size > MAX_UPLOAD_SIZE
    ? `파일 크기는 10MB를 넘을 수 없습니다. (선택한 파일: ${(file.size / 1024 / 1024).toFixed(1)}MB)`
    : null

/**
 * 업로드 실패 사유를 화면에 띄울 문구로 바꾼다. 서버는 413에 "파일 크기는 10Mb를 넘을 수
 * 없습니다" 처럼 원인을 담아 주는데, 호출부가 이를 버리고 "업로드에 실패했습니다" 만 띄우면
 * 사용자는 무엇을 고쳐야 할지 알 수 없다.
 */
export const describeUploadError = (err: unknown): string => {
  if (axios.isAxiosError(err) && typeof err.response?.data?.message === 'string') {
    return err.response.data.message
  }
  if (err instanceof Error && err.message) return err.message
  return '업로드에 실패했습니다.'
}

export interface PresignedUpload {
  key: string
  uploadUrl: string
  /** 업로드한 뒤 읽을 주소. 지원서처럼 공개하지 않는 용도면 null, 이 필드가 없던 서버면 undefined. */
  publicUrl?: string | null
}

/** hwp 처럼 브라우저가 형식을 모르는 파일은 type 이 비어 있다. 서명과 업로드가 같은 값을 써야 한다. */
const contentTypeOf = (file: File): string => file.type || 'application/octet-stream'

export const requestPresignedUpload = async (
  apiClient: AxiosInstance,
  file: File,
  s3key: string
): Promise<PresignedUpload> => {
  const response = await apiClient.post('/resource/presigned-upload', {
    fileName: file.name,
    contentType: contentTypeOf(file),
    fileSize: file.size,
    s3key
  })
  return unwrapOnce<PresignedUpload>(response.data)
}

/** 업로드 주소에서 5분이면 만료되는 서명 쿼리를 뗀 S3 주소. */
const toPublicUrl = (uploadUrl: string): string => {
  const url = new URL(uploadUrl)
  return url.origin + url.pathname
}

/**
 * 업로드한 공개 파일을 저장하고 보여줄 때 쓸 주소. 서버가 정한 주소(배포 환경은 CDN)를 쓰고,
 * 서버가 publicUrl 을 주지 않으면 S3 주소를 쓴다 — Web 이 먼저 배포돼도 업로드가 깨지지 않는다.
 */
export const getPublicFileUrl = ({ uploadUrl, publicUrl }: PresignedUpload): string =>
  publicUrl ?? toPublicUrl(uploadUrl)

/**
 * presigned URL은 서명에 헤더 집합이 포함돼 있어 서명한 Content-Type 외에 Authorization 헤더
 * 등을 더 붙이면 서명이 깨진다. apiClient가 아니라 순수 fetch를 쓴다.
 */
export const uploadFileToS3 = async (uploadUrl: string, file: File): Promise<void> => {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentTypeOf(file) },
    body: file
  })
  if (!response.ok) {
    throw new Error(`파일 업로드에 실패했습니다. (status: ${response.status})`)
  }
}
