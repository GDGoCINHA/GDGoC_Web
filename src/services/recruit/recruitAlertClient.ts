import type { AxiosInstance } from 'axios'

import { publicClient } from '@/lib/api/publicClient'
import type {
  RecruitAlertMail,
  RecruitAlertOverview,
  RecruitAlertRequest,
  RecruitAlertSubscriber,
  RecruitAlertTarget,
  RecruitAlertType
} from '@/types/recruitAlert'

const PUBLIC_PATH = '/recruit/member/alert'
const ADMIN_PATH = '/admin/recruit/member/alert'

/** 지금 신청할 수 있는 알림. 신청을 받지 않으면 `null`. */
export const fetchAvailableAlertType = async (): Promise<RecruitAlertType | null> => {
  const { data } = await publicClient.get(PUBLIC_PATH)
  return data.data?.alertType ?? null
}

export const requestRecruitAlert = async (request: RecruitAlertRequest): Promise<void> => {
  await publicClient.post(PUBLIC_PATH, request)
}

export const fetchAlertOverview = async (
  apiClient: AxiosInstance
): Promise<RecruitAlertOverview> => {
  const { data } = await apiClient.get(ADMIN_PATH)
  return data.data
}

export const updateAlertSetting = async (
  apiClient: AxiosInstance,
  alertType: RecruitAlertType,
  enabled: boolean
): Promise<void> => {
  await apiClient.put(`${ADMIN_PATH}/settings/${alertType}`, { enabled })
}

export const fetchAlertMail = async (
  apiClient: AxiosInstance,
  params: RecruitAlertTarget
): Promise<RecruitAlertMail> => {
  const { data } = await apiClient.get(`${ADMIN_PATH}/mails/template`, { params })
  return data.data
}

/** 새로 대기열에 넣은 수를 준다. */
export const sendAlertMail = async (
  apiClient: AxiosInstance,
  request: RecruitAlertTarget & RecruitAlertMail
): Promise<number> => {
  const { data } = await apiClient.post(`${ADMIN_PATH}/mails`, request)
  return data.data.enqueuedCount
}

export const retryFailedAlertMail = async (
  apiClient: AxiosInstance,
  target: RecruitAlertTarget
): Promise<number> => {
  const { data } = await apiClient.post(`${ADMIN_PATH}/mails/retry-failed`, target)
  return data.data.retriedCount
}

export const fetchAlertSubscribers = async (
  apiClient: AxiosInstance,
  params: RecruitAlertTarget & { page: number; size: number }
): Promise<{ rows: RecruitAlertSubscriber[]; totalPages: number; totalElements: number }> => {
  const { data } = await apiClient.get(`${ADMIN_PATH}/subscribers`, { params })
  return {
    rows: data.data ?? [],
    totalPages: data.meta?.totalPages || 1,
    totalElements: data.meta?.totalElements ?? 0
  }
}

export const deleteAlertSubscribers = async (
  apiClient: AxiosInstance,
  ids: number[]
): Promise<number> => {
  const { data } = await apiClient.delete(`${ADMIN_PATH}/subscribers`, {
    params: { ids: ids.join(',') }
  })
  return data.data.deletedCount
}

export const deleteAllAlertSubscribers = async (
  apiClient: AxiosInstance,
  params: RecruitAlertTarget
): Promise<number> => {
  const { data } = await apiClient.delete(`${ADMIN_PATH}/subscribers/all`, { params })
  return data.data.deletedCount
}
