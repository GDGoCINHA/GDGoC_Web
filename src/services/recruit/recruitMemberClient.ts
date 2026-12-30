import type { AxiosInstance } from 'axios'

import type { RecruitMemberApplication, RecruitMemberSummary } from '@/types/recruitMember'

const PATH = '/recruit/member'

type MemberListQuery = {
  /** 1부터 센다. */
  page: number
  size: number
  name?: string
  /** 비우면 모든 학기. */
  semester?: string
}

type MemberListResponse = {
  data?: RecruitMemberSummary[]
  meta?: { totalElements: number; totalPages: number }
}

/** 부원 지원자 목록. 최근에 낸 지원서가 먼저 온다. */
export const fetchMemberApplicants = async (
  apiClient: AxiosInstance,
  { page, size, name, semester }: MemberListQuery
) => {
  const { data } = await apiClient.get<MemberListResponse>(PATH, {
    params: {
      page: page - 1,
      size,
      sort: 'createdAt',
      dir: 'DESC',
      ...(name ? { question: name } : {}),
      ...(semester ? { admissionSemester: semester } : {})
    }
  })
  return {
    members: data.data ?? [],
    totalPages: data.meta?.totalPages || 1,
    totalElements: data.meta?.totalElements ?? 0
  }
}

export const fetchMemberApplication = async (apiClient: AxiosInstance, memberId: number) =>
  (await apiClient.get<{ data: RecruitMemberApplication }>(`${PATH}/${memberId}`)).data.data
