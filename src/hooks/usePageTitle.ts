import { useEffect } from 'react'

import { SITE_NAME } from '@/lib/seo'

/**
 * 불러온 글의 제목을 탭과 검색 결과 제목으로 쓴다.
 *
 * 상세 화면은 `?id=` 로 갈리는 정적 파일 하나라 빌드할 때 제목을 알 수 없다.
 */
export function usePageTitle(title: string | null | undefined) {
  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = `${title} | ${SITE_NAME}`
    return () => {
      // 다음 화면이 이미 제목을 바꿨으면 되돌리지 않는다.
      if (document.title === `${title} | ${SITE_NAME}`) document.title = previous
    }
  }, [title])
}
