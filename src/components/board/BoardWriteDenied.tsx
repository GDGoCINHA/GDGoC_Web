import { BoardMessageScreen } from '@/components/board/BoardMessageScreen'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'

/**
 * 글쓰기 권한이 없을 때의 화면.
 *
 * 비로그인은 권한 부족이 아니다. 정적 HTML 도 user 없이 그려지므로 403 화면이 깜빡이지 않게 가른다.
 */
export function BoardWriteDenied({ isLoggedIn }: { isLoggedIn: boolean }) {
  if (isLoggedIn) return <ForbiddenScreen description="글쓰기 권한이 없습니다." />
  return <BoardMessageScreen message="글쓰기 권한이 없습니다." />
}
