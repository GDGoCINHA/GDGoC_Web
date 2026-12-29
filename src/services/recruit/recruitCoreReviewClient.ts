import type { AxiosInstance } from 'axios'

import type {
  CoreInterviewerCandidate,
  CoreInterviewInput,
  CoreReview,
  CoreReviewNoteInput,
  CoreReviewNoteKind,
  CoreReviewVote,
  RecruitCoreApplicantDetail
} from '@/types/recruitCoreReview'

const pathOf = (applicationId: number) => `/admin/recruit/core/applications/${applicationId}`

type Wrapped<T> = { data: T }

/** 지원서 상세는 감싸지 않고 온다. 아래 심사 API 는 `{ code, message, data }` 로 감싸여 온다. */
export const fetchCoreApplicant = async (apiClient: AxiosInstance, applicationId: number) =>
  (await apiClient.get<RecruitCoreApplicantDetail>(pathOf(applicationId))).data

/**
 * 지원서 하나의 심사 요청 모음. 바꾸는 요청은 모두 바뀐 심사 상황을 돌려준다.
 */
export const createCoreReviewClient = (apiClient: AxiosInstance, applicationId: number) => {
  const base = pathOf(applicationId)
  const fetchReview = async () =>
    (await apiClient.get<Wrapped<CoreReview>>(`${base}/review`)).data.data

  return {
    fetchReview,
    fetchCandidates: async () =>
      (await apiClient.get<Wrapped<CoreInterviewerCandidate[]>>(`${base}/interviewer-candidates`))
        .data.data,
    startInterview: async (note: string) =>
      (await apiClient.post<Wrapped<CoreReview>>(`${base}/interview`, { note })).data.data,
    updateInterview: async (input: CoreInterviewInput) =>
      (await apiClient.put<Wrapped<CoreReview>>(`${base}/interview`, input)).data.data,
    vote: async (vote: CoreReviewVote, comment: string) =>
      (await apiClient.put<Wrapped<CoreReview>>(`${base}/vote`, { vote, comment })).data.data,
    cancelVote: async () => (await apiClient.delete<Wrapped<CoreReview>>(`${base}/vote`)).data.data,
    addNote: async (kind: CoreReviewNoteKind, input: CoreReviewNoteInput) =>
      (await apiClient.post<Wrapped<CoreReview>>(`${base}/notes`, { kind, ...input })).data.data,
    updateNote: async (noteId: number, input: CoreReviewNoteInput) =>
      (await apiClient.put<Wrapped<CoreReview>>(`${base}/notes/${noteId}`, input)).data.data,
    deleteNote: async (noteId: number) =>
      (await apiClient.delete<Wrapped<CoreReview>>(`${base}/notes/${noteId}`)).data.data,
    accept: async (resultNote: string, overwriteTeamIfExists: boolean) => {
      await apiClient.post(`${base}/accept`, { resultNote, overwriteTeamIfExists })
      return fetchReview()
    },
    reject: async (resultNote: string) => {
      await apiClient.post(`${base}/reject`, { resultNote })
      return fetchReview()
    }
  }
}

export type CoreReviewClient = ReturnType<typeof createCoreReviewClient>
