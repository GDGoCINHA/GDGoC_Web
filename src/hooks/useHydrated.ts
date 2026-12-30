import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * 하이드레이션이 끝났는가. 정적 HTML 은 비로그인으로 만들어지므로, 저장된 로그인 정보로
 * 첫 렌더부터 다르게 그리면 React 가 어긋난 화면을 버리고 전체를 다시 그린다.
 */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
