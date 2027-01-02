import axios, { type AxiosInstance } from 'axios'

import { readClubError } from '@/services/club/clubClient'

/** 서버 `S3KeyType` 중 지원서에 쓰는 것. 공개되지 않는 파일이다. */
export type RecruitFileKind = 'recruitCore' | 'recruitMember' | 'recruitForm'

/**
 * 지원서에 붙일 파일을 올리고 저장된 키를 받는다.
 *
 * S3 로 바로 보내지 않고 서버를 거친다. 서버가 내용이 확장자와 맞는지 확인하고, 제출한 뒤에
 * 파일을 바꿔치기할 수 있는 쓰기 주소가 브라우저에 남지 않는다.
 */
export const uploadRecruitFile = async (
  apiClient: AxiosInstance,
  file: File,
  kind: RecruitFileKind
): Promise<string> => {
  const body = new FormData()
  body.append('file', file)
  body.append('s3key', kind)
  const { data } = await apiClient.post<{ data: { key: string } }>('/resource/image', body)
  return data.data.key
}

/** 제출한 지원서의 파일을 어디서 받는지. 열 때마다 서버가 로그인과 권한을 확인한다. */
export type SubmittedFileSource = {
  apiClient: AxiosInstance
  path: string
}

export const coreApplicationFiles = (
  apiClient: AxiosInstance,
  applicationId: number
): SubmittedFileSource => ({ apiClient, path: `/recruit/core/applications/${applicationId}/files` })

export const memberApplicationFiles = (
  apiClient: AxiosInstance,
  memberId: number
): SubmittedFileSource => ({ apiClient, path: `/recruit/member/${memberId}/files` })

export const myMemberApplicationFiles = (apiClient: AxiosInstance): SubmittedFileSource => ({
  apiClient,
  path: '/recruit/member/applications/me/files'
})

const fetchBlob = async ({ apiClient, path }: SubmittedFileSource, suffix: string) =>
  (await apiClient.get<Blob>(`${path}/${suffix}`, { responseType: 'blob' })).data

export const fetchSubmittedFile = (source: SubmittedFileSource, fileId: string) =>
  fetchBlob(source, fileId)

export const fetchSubmittedThumbnail = (source: SubmittedFileSource, fileId: string) =>
  fetchBlob(source, `${fileId}/thumbnail`)

/** 파일로 받는 요청이라 서버의 안내 문구도 파일로 온다. 상태만 보고 문구를 정한다. */
export const describeSubmittedFileError = (error: unknown): string =>
  axios.isAxiosError(error) && error.response?.status === 404
    ? '파일을 찾을 수 없습니다.'
    : readClubError(error, '파일을 불러오지 못했습니다.')
