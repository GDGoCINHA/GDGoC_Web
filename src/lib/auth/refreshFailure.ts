import axios from 'axios'

/** 서버가 리프레시 토큰을 거절할 때 쓰는 상태. 만료·위조는 403(INVALID_REFRESH_TOKEN)이다. */
const REJECTED_STATUSES = [400, 401, 403]

/**
 * 토큰 갱신이 **거절된** 실패인가. 이때만 로그아웃한다.
 *
 * 연결 끊김·5xx·429 는 토큰이 잘못됐다는 뜻이 아니다. 배포할 때마다 서버가 잠깐 내려가므로,
 * 이것까지 로그아웃으로 다루면 그 순간 접속해 있던 사람이 모두 로그인을 잃는다.
 * axios 에러가 아니면 보낼 리프레시 토큰이 없었던 것이라 거절로 본다.
 */
export const isRefreshRejected = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) return true
  return error.response !== undefined && REJECTED_STATUSES.includes(error.response.status)
}
