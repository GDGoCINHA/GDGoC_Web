import axios from 'axios'
import { useCallback, useRef, useState } from 'react'
import { toast } from '@/lib/toast'
import { readClubError } from '@/services/club/clubClient'

type ActionMessages = {
  /** 성공 안내. 결과가 눈앞에서 바로 바뀌는 동작(좋아요 등)은 비워 둔다. */
  success?: string
  /** 서버가 이유를 주지 않았을 때의 실패 안내 */
  failure?: string
}

/**
 * 서버에 요청하는 버튼의 공통 처리: 처리 중 표시 · 중복 클릭 방지 · 결과 안내.
 *
 * 버튼에는 `aria-busy={pending === '키'}` 와 `disabled={busy}` 를 준다. 누른 버튼에만 스피너가 돈다
 * (`globals.css` 의 Button Feedback). 실패 문구를 입력 칸 옆에 보여주는 폼에는 쓰지 않는다.
 */
export const useAction = () => {
  const [pending, setPending] = useState<string | null>(null)
  const runningRef = useRef(false)

  const run = useCallback(
    async (
      key: string,
      task: () => Promise<unknown>,
      { success, failure }: ActionMessages = {}
    ): Promise<boolean> => {
      // 상태가 화면에 반영되기 전의 두 번째 클릭도 막는다.
      if (runningRef.current) return false
      runningRef.current = true
      setPending(key)
      try {
        await task()
        if (success) toast.success(success)
        return true
      } catch (err) {
        // 로그인 만료는 인증 클라이언트가 이미 알리고 로그인 화면으로 보낸다.
        const expired = axios.isAxiosError(err) && err.response?.status === 401
        if (!expired) toast.error(readClubError(err, failure))
        return false
      } finally {
        runningRef.current = false
        setPending(null)
      }
    },
    []
  )

  return { pending, busy: pending !== null, run }
}
