import type { AdminScreen, AdminTopic } from '@/constant/navigation/adminNav'
import { hasAtLeast, type RoleHolder } from '@/utils/auth/role'

const trimSlash = (path: string) => (path.endsWith('/') ? path.slice(0, -1) : path)

/**
 * 지금 주소가 메뉴의 주소이거나 그 아래인가.
 *
 * `trailingSlash: true` 라 링크는 `/board/notices/` 인데 상세는 `/board/notices/detail` 처럼
 * 더 깊다. 접두사로 비교해야 상세에서도 메뉴가 켜진다.
 */
export function isPathWithin(pathname: string, url: string): boolean {
  const path = trimSlash(pathname)
  const base = trimSlash(url)
  // '/' 는 접두사로 비교하면 모든 경로에서 켜진다
  if (!base) return !path
  return path === base || path.startsWith(`${base}/`)
}

/** `teams` 는 CORE 이상일 때만 통한다. 서버의 팀 조건과 같다. */
export const canOpenScreen = (
  holder: (RoleHolder & { team?: string | null }) | undefined | null,
  screen: AdminScreen
): boolean =>
  hasAtLeast(holder, screen.minRole) ||
  (hasAtLeast(holder, 'CORE') && !!screen.teams?.some((team) => team === holder?.team))

/** 볼 수 있는 화면만 남긴다. 순서는 정의한 그대로고, 남는 화면이 없는 주제는 뺀다. */
export const visibleTopics = (
  topics: AdminTopic[],
  holder: Parameters<typeof canOpenScreen>[0]
): AdminTopic[] =>
  topics
    .map((topic) => ({
      ...topic,
      screens: topic.screens.filter((screen) => canOpenScreen(holder, screen))
    }))
    .filter((topic) => topic.screens.length > 0)

export type AdminLocation = { topic?: AdminTopic; screen?: AdminScreen }

/**
 * 지금 주소가 속한 주제와 화면. 가장 길게 맞는 화면 하나만 고른다 —
 * `/dashboard/club/review` 는 `/dashboard/club` 과도 맞아서 그냥 비교하면 탭이 둘 켜진다.
 */
export function locateAdminScreen(topics: AdminTopic[], pathname: string): AdminLocation {
  let found: AdminLocation = {}
  let longest = 0

  topics.forEach((topic) =>
    topic.screens.forEach((screen) =>
      [screen.href, ...(screen.aliases ?? [])].forEach((url) => {
        if (url.length > longest && isPathWithin(pathname, url)) {
          found = { topic, screen }
          longest = url.length
        }
      })
    )
  )
  if (found.screen) return found

  return {
    topic: topics.find((topic) => topic.relatedPaths?.some((url) => isPathWithin(pathname, url)))
  }
}
