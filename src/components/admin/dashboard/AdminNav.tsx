'use client'

import Link from 'next/link'
import { useLayoutEffect, useMemo, useRef } from 'react'

import { ADMIN_HOME_MENU, ADMIN_TOPICS } from '@/constant/navigation/adminNav'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/utils/cn'
import { locateAdminScreen, visibleTopics } from '@/utils/navigation'

const ROW_CLASS =
  'no-scrollbar relative flex items-center overflow-x-auto px-[clamp(20px,4vw,44px)]'

/** 좁은 화면에서 지금 탭이 줄 밖에 있으면 보이는 자리로 민다. 세로 스크롤은 건드리지 않는다. */
function useRevealCurrentTab(current: string | undefined) {
  const rowRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const row = rowRef.current
    const tab = row?.querySelector<HTMLElement>('[data-current="true"]')
    if (!row || !tab) return
    row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2
  }, [current])

  return rowRef
}

/**
 * 대시보드의 2단 탭. 윗줄은 주제, 아랫줄은 그 주제의 화면이다.
 *
 * 고른 탭을 앞으로 옮기지 않는다. 순서는 `adminNav.ts` 에 적힌 그대로고, 권한이 없는 탭만 빠진다.
 */
export default function AdminNav({ pathname }: { pathname: string }) {
  const { user } = useAuth()
  const topics = useMemo(() => visibleTopics(ADMIN_TOPICS, user), [user])
  // 권한이 없는 화면도 어느 주제인지는 안다. 거른 목록에서 찾으면 403 화면에서 「홈」이 켜진다.
  const { topic: locatedTopic, screen: currentScreen } = locateAdminScreen(ADMIN_TOPICS, pathname)
  const currentTopic = topics.find((topic) => topic.id === locatedTopic?.id)

  const topicRowRef = useRevealCurrentTab(currentTopic?.id)
  const screenRowRef = useRevealCurrentTab(currentScreen?.href)

  const tabs = [
    { key: 'home', label: ADMIN_HOME_MENU.label, href: ADMIN_HOME_MENU.url, active: !locatedTopic },
    ...topics.map((topic) => ({
      key: topic.id,
      label: topic.label,
      href: topic.screens[0]?.href ?? ADMIN_HOME_MENU.url,
      active: topic.id === currentTopic?.id
    }))
  ]

  return (
    // z-10: 온보딩·모집 관리의 고정 배경(z-0) 위에 그린다.
    <div className="relative z-10 border-b border-admin-line-soft bg-admin-card font-pretendard text-admin-ink">
      <nav ref={topicRowRef} aria-label="대시보드 주제" className={cn(ROW_CLASS, 'gap-6')}>
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            data-current={tab.active}
            // 'page' 는 아랫줄의 화면 탭이 갖는다. 주제는 그 화면을 품은 자리라 'true' 다.
            aria-current={tab.active ? (currentTopic ? 'true' : 'page') : undefined}
            className={cn(
              'flex h-12 shrink-0 items-center whitespace-nowrap border-b-2 text-[15px] transition-colors duration-200',
              tab.active
                ? 'border-admin-accent text-admin-ink'
                : 'border-transparent text-admin-ink-muted hover:text-admin-ink'
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {currentTopic && (
        <nav
          ref={screenRowRef}
          aria-label={`${currentTopic.label} 화면`}
          className={cn(ROW_CLASS, 'gap-2 border-t border-admin-line-soft py-2.5')}
        >
          {currentTopic.screens.map((screen) => {
            const active = screen.href === currentScreen?.href
            return (
              <Link
                key={screen.href}
                href={screen.href}
                data-current={active}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] transition-colors duration-200',
                  active
                    ? 'border-admin-line-current bg-admin-badge text-admin-ink'
                    : 'border-admin-line text-admin-ink-muted hover:border-admin-accent hover:text-admin-ink'
                )}
              >
                {screen.label}
              </Link>
            )
          })}
        </nav>
      )}
    </div>
  )
}
