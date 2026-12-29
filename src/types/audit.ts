/** 운영진이 한 일 한 건. 서버 `AuditLogResponse`. */
export type AuditLog = {
  id: number
  occurredAt: string
  /** 관리자 로그인 계정이면 없다. */
  actorUserId: number | null
  /** 그때의 이름. 탈퇴해도 바뀌지 않는다. */
  actorName: string
  actorRole: string | null
  actorTeam: string | null
  action: string
  endpoint: string
  /** 대상 번호. 예: userId=12 */
  target: string | null
  /** 전후 값. 예: 역할: MEMBER → CORE */
  detail: string | null
  /** HTTP 응답 코드. 400 이상이면 거절되거나 실패한 시도다. */
  status: number
}

export type AuditLogFilter = {
  from?: string
  to?: string
  actor?: string
  action?: string
}
