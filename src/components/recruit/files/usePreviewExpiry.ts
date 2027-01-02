import { useEffect } from 'react'

/** 미리보기를 켜 둘 수 있는 시간. 자리를 비운 화면에 지원자의 개인정보가 남지 않게 한다. */
const PREVIEW_LIFETIME_MINUTES = 10

export const PREVIEW_EXPIRED_MESSAGE = `개인정보 보호를 위해 ${PREVIEW_LIFETIME_MINUTES}분이 지나 미리보기를 닫았습니다.`

/**
 * 파일을 받은 지 정해진 시간이 지나면 알린다.
 *
 * @param blob 화면에 띄운 파일. 없으면 시간을 재지 않는다
 */
export function usePreviewExpiry(blob: Blob | null, onExpire: () => void) {
  useEffect(() => {
    if (!blob) return
    const expiresAt = Date.now() + PREVIEW_LIFETIME_MINUTES * 60_000
    const check = () => {
      if (Date.now() >= expiresAt) onExpire()
    }
    const timer = setTimeout(onExpire, expiresAt - Date.now())
    // 노트북을 덮거나 탭이 잠들면 타이머가 멈춘다. 다시 볼 때 시각으로 확인한다.
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [blob, onExpire])
}
