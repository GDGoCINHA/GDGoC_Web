import type { AxiosInstance } from 'axios'

import type { RecruitType } from '@/types/landing.admin'
import type { RecruitDocument, RecruitForm, RecruitGuide } from '@/types/recruitForm'

export const RECRUIT_FORM_PATH: Record<RecruitType, string> = {
  CORE: '/recruit/core/form',
  MEMBER: '/recruit/member/form'
}

export const RECRUIT_GUIDE_PATH = '/recruit/guide'

/** 로그인 전에도 보는 공개 GET 이라 authorizedClient 를 쓰지 않는다. */
export const fetchRecruitDocument = async <T>(path: string): Promise<RecruitDocument<T>> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}${path}`)
  if (!response.ok) throw new Error(`status ${response.status}`)
  const body = (await response.json()) as { data?: RecruitDocument<T> }
  if (!body.data?.content) throw new Error('content 없음')
  return body.data
}

export const saveRecruitForm = async (
  apiClient: AxiosInstance,
  recruitType: RecruitType,
  document: RecruitDocument<RecruitForm>
): Promise<RecruitDocument<RecruitForm>> => {
  const response = await apiClient.put(`/admin/recruit/${recruitType}/form`, document)
  return response.data.data
}

export const saveRecruitGuide = async (
  apiClient: AxiosInstance,
  document: RecruitDocument<RecruitGuide>
): Promise<RecruitDocument<RecruitGuide>> => {
  const response = await apiClient.put('/admin/recruit/guide', document)
  return response.data.data
}
