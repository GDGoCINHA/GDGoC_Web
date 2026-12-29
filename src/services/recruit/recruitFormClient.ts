import type { AxiosInstance } from 'axios'

import type { TeamValue } from '@/constant/team'
import type { RecruitType } from '@/types/landing.admin'
import type {
  RecruitDocument,
  RecruitForm,
  RecruitGuide,
  RecruitTeamForm,
  RecruitTeamFormDocument
} from '@/types/recruitForm'

export const RECRUIT_FORM_PATH: Record<RecruitType, string> = {
  CORE: '/recruit/core/form',
  MEMBER: '/recruit/member/form'
}

/** 모든 팀의 질문을 한 번에 준다. */
export const RECRUIT_TEAM_FORMS_PATH = '/recruit/core/form/teams'

export const RECRUIT_GUIDE_PATH = '/recruit/guide'

/** 로그인 전에도 보는 공개 GET 이라 authorizedClient 를 쓰지 않는다. */
export const fetchRecruitData = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}${path}`)
  if (!response.ok) throw new Error(`status ${response.status}`)
  const body = (await response.json()) as { data?: T }
  if (!body.data) throw new Error('data 없음')
  return body.data
}

export const fetchRecruitForm = (recruitType: RecruitType) =>
  fetchRecruitData<RecruitDocument<RecruitForm>>(RECRUIT_FORM_PATH[recruitType])

export const fetchRecruitGuide = () =>
  fetchRecruitData<RecruitDocument<RecruitGuide>>(RECRUIT_GUIDE_PATH)

export const fetchRecruitTeamForm = async (team: TeamValue): Promise<RecruitTeamFormDocument> => {
  const forms = await fetchRecruitData<RecruitTeamFormDocument[]>(RECRUIT_TEAM_FORMS_PATH)
  const form = forms.find((item) => item.team === team)
  if (!form) throw new Error(`${team} 질문 없음`)
  return form
}

export const saveRecruitForm = async (
  apiClient: AxiosInstance,
  recruitType: RecruitType,
  document: RecruitDocument<RecruitForm>
): Promise<RecruitDocument<RecruitForm>> => {
  const response = await apiClient.put(`/admin/recruit/${recruitType}/form`, document)
  return response.data.data
}

/** 그 팀의 LEAD 와 ORGANIZER 이상만 저장할 수 있다. */
export const saveRecruitTeamForm = async (
  apiClient: AxiosInstance,
  team: TeamValue,
  document: RecruitDocument<RecruitTeamForm>
): Promise<RecruitDocument<RecruitTeamForm>> => {
  const response = await apiClient.put(`/admin/recruit/core/form/teams/${team}`, document)
  return response.data.data
}

export const saveRecruitGuide = async (
  apiClient: AxiosInstance,
  document: RecruitDocument<RecruitGuide>
): Promise<RecruitDocument<RecruitGuide>> => {
  const response = await apiClient.put('/admin/recruit/guide', document)
  return response.data.data
}
