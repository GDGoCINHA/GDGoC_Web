'use client'

import { useContext, useSyncExternalStore } from 'react'
import AuthContext from '@/context/AuthProvider'

// Suspense 안의 각 화면이 정적 HTML을 연결하는 동안은 로그인 전 메뉴를 유지한다.
// 연결 직후에는 현재 컨텍스트를 사용한다. 인증 상태 갱신은 AuthProvider가 구독한다.
const subscribe = () => () => {}
const clientReady = () => true
const serverReady = () => false

export const useAuth = () => {
  const context = useContext(AuthContext)
  const authReady = useSyncExternalStore(subscribe, clientReady, serverReady)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return { ...context, authReady, user: authReady ? context.user : null }
}
