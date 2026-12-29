/**
 * 버튼을 누른 결과를 화면 위쪽에 잠깐 띄우는 안내.
 *
 * 컴포넌트 밖(훅·이벤트 핸들러)에서도 부를 수 있게 Context 대신 모듈 상태를 쓴다. 그리는 곳은 루트
 * 레이아웃의 `ToastViewport` 하나라, 안내를 띄운 뒤 다른 화면으로 옮겨도 사라지지 않는다.
 */

export type ToastTone = 'success' | 'error' | 'info'

export type ToastItem = {
  id: number
  tone: ToastTone
  message: string
}

/** 실패는 읽고 대처해야 하므로 더 오래 둔다. */
const DURATION_MS: Record<ToastTone, number> = { success: 3500, info: 5000, error: 7000 }

const MAX_VISIBLE = 3

const EMPTY: ToastItem[] = []

let items: ToastItem[] = EMPTY
let nextId = 1
const listeners = new Set<() => void>()

const publish = (next: ToastItem[]) => {
  items = next
  listeners.forEach((listener) => listener())
}

const show = (tone: ToastTone, message: string) => {
  // 같은 안내가 겹치면 쌓지 않고 새것으로 바꾼다. 연달아 눌러도 한 번만 보인다.
  const others = items.filter((item) => item.tone !== tone || item.message !== message)
  publish([...others, { id: nextId++, tone, message }].slice(-MAX_VISIBLE))
}

export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('error', message),
  info: (message: string) => show('info', message)
}

export const dismissToast = (id: number) => publish(items.filter((item) => item.id !== id))

export const toastDuration = (tone: ToastTone) => DURATION_MS[tone]

export const subscribeToasts = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const readToasts = () => items

/** 정적 HTML 에는 안내가 없다. */
export const readServerToasts = () => EMPTY
