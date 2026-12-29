export const PENDING_SIGNUP_STORAGE_KEY = 'gdgoc.pendingSignup'

export interface PendingSignupPayload {
  /** 가입할 때 서버가 본인을 다시 확인하는 구글 ID 토큰. 약 1시간 뒤 만료된다. */
  idToken: string
  oauthSubject: string
  email: string
  name: string
  picture?: string
  next?: string
}
