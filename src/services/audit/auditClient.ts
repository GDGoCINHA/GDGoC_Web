import type { AxiosInstance } from 'axios'

import type { AuditLog, AuditLogFilter } from '@/types/audit'

/** 감사로그 조회. LEAD 이상만 된다. 서버에 수정·삭제 API 는 없다. */
export const fetchAuditLogs = async (
  apiClient: AxiosInstance,
  params: AuditLogFilter & { page: number; size: number }
): Promise<{ rows: AuditLog[]; totalPages: number; totalElements: number }> => {
  const { data } = await apiClient.get('/admin/audit-logs', { params })
  return {
    rows: data.data ?? [],
    totalPages: data.meta?.totalPages || 1,
    totalElements: data.meta?.totalElements ?? 0
  }
}
