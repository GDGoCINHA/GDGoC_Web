import type { AxiosInstance } from 'axios'

import type {
  CurrentSemester,
  NextStaffRole,
  PreviousRole,
  SemesterCode,
  SemesterInfo,
  SemesterRosterRow,
  SemesterTransitionPreview,
  SemesterTransitionResult,
  StaffTeam
} from '@/types/semester'

/** 학기 API. 서버 `inha.gdgoc.domain.semester`. */
const unwrap = <T>(payload: unknown): T => (payload as { data: T }).data

/** 운영진이 전환한 현재 학기. 날짜로 계산하지 않는다 — 서버와 어긋난다. */
export const fetchCurrentSemester = async (apiClient: AxiosInstance): Promise<CurrentSemester> =>
  unwrap<CurrentSemester>((await apiClient.get('/semesters/current')).data)

export const fetchSemesters = async (apiClient: AxiosInstance): Promise<SemesterInfo[]> =>
  unwrap<SemesterInfo[]>((await apiClient.get('/admin/semesters')).data)

export const fetchSemesterRoster = async (
  apiClient: AxiosInstance,
  code: SemesterCode,
  params: { q?: string; role?: string; team?: string; page: number; size: number }
): Promise<{ rows: SemesterRosterRow[]; totalPages: number; totalElements: number }> => {
  const { data } = await apiClient.get(`/admin/semesters/${code}/roster`, { params })
  return {
    rows: unwrap<SemesterRosterRow[]>(data) ?? [],
    totalPages: data.meta?.totalPages || 1,
    totalElements: data.meta?.totalElements ?? 0
  }
}

export const fetchTransitionPreview = async (
  apiClient: AxiosInstance
): Promise<SemesterTransitionPreview> =>
  unwrap<SemesterTransitionPreview>(
    (await apiClient.get('/admin/semesters/transition/preview')).data
  )

export const transitionSemester = async (
  apiClient: AxiosInstance,
  payload: {
    from: SemesterCode
    to: SemesterCode
    staff: { userId: number; role: NextStaffRole; team: StaffTeam }[]
    previousRoles: { userId: number; role: PreviousRole }[]
  }
): Promise<SemesterTransitionResult> =>
  unwrap<SemesterTransitionResult>(
    (await apiClient.post('/admin/semesters/transition', payload)).data
  )
