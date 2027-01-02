import type { AxiosInstance } from 'axios'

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
