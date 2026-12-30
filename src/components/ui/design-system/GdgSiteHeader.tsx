'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { MouseEvent } from 'react'
import { User } from 'lucide-react'

import DuskBrand from '@/components/ui/common/DuskBrand'
import {
  ADMIN_ENTRY_MENU,
  HOME_MENU,
  PROFILE_MENU,
  PUBLIC_MENUS
} from '@/constant/navigation/publicNav'
import { useAuth } from '@/hooks/useAuth'
import { useHydrated } from '@/hooks/useHydrated'
import { canOpenDashboard } from '@/utils/auth/role'
import { cn } from '@/utils/cn'
import { isPathWithin } from '@/utils/navigation'

export type GdgSiteHeaderProps = {
  className?: string
}

/**
 * 운영진만 보는 대시보드 입구. 랜딩 헤더의 「콘텐츠 관리」와 같은 테두리 버튼이다 —
 * 일반 메뉴와 섞여 보이면 안 되고, 강조색(ember)은 지원하기 같은 주 행동 몫이다.
 */
const ADMIN_ENTRY_CLASS =
  'inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full border border-[rgba(240,234,228,0.22)] px-3.5 text-[13px] text-dusk-ink-400 transition-colors hover:border-[rgba(208,129,85,0.6)] hover:text-dusk-ink-100'

const PC_LINK_CLASS = 'whitespace-nowrap border-b-2 pb-[3px] text-[15px] transition-colors'
const PC_LINK_ACTIVE = 'border-b-ember text-dusk-ink-100'
const PC_LINK_IDLE = 'border-b-transparent text-dusk-ink-500 hover:text-dusk-ink-100'

/** 모바일은 서랍 없이 탭 줄에 다 꺼내 둔다. 내 정보는 오른쪽 위 아이콘이 맡는다. */
const MOBILE_TABS = [HOME_MENU, ...PUBLIC_MENUS]

/**
 * 공개 화면의 상단 메뉴. 어느 화면에서 그려도 항목과 순서가 같다.
 *
 * 화면이 메뉴를 넘기지 않는다. 달라지는 것은 현재 위치 표시와, 권한·로그인에 따른 오른쪽 끝뿐이다.
 */
export function GdgSiteHeader({ className }: GdgSiteHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user: storedUser } = useAuth()
  const user = useHydrated() ? storedUser : null
  const isActive = (url: string) => isPathWithin(pathname, url)
  // 화면에서 숨기는 것일 뿐 막는 것은 대시보드 가드와 서버다
  const showAdminEntry = canOpenDashboard(user)

  /**
   * 로그인하고 보던 글로 돌아오게 쿼리(`?id=`)까지 넘긴다. `useSearchParams` 를 쓰면
   * 정적 빌드에서 이 헤더를 쓰는 모든 화면에 Suspense 가 필요해져서 누를 때 읽는다.
   */
  const handleLogin = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    router.push(`/login?next=${encodeURIComponent(pathname + window.location.search)}`)
  }
  const loginHref = `/login?next=${encodeURIComponent(pathname)}`

  return (
    <header
      className={cn(
        'ios-solid-header sticky top-0 z-40 w-full border-b border-b-[rgba(240,234,228,0.08)] bg-[rgba(27,22,34,0.72)] backdrop-blur-[18px] pc:h-[68px]',
        className
      )}
    >
      <div className="hidden h-full pc:block">
        <div className="flex h-full items-center justify-between gap-6 px-[clamp(20px,4vw,44px)]">
          <DuskBrand />

          <nav className="flex items-center gap-[clamp(12px,2vw,28px)]">
            {PUBLIC_MENUS.map((menu) => (
              <Link
                key={menu.url}
                href={menu.url}
                aria-current={isActive(menu.url) ? 'page' : undefined}
                className={cn(PC_LINK_CLASS, isActive(menu.url) ? PC_LINK_ACTIVE : PC_LINK_IDLE)}
              >
                {menu.label}
              </Link>
            ))}
            {showAdminEntry && (
              <Link href={ADMIN_ENTRY_MENU.url} className={ADMIN_ENTRY_CLASS}>
                {ADMIN_ENTRY_MENU.label}
              </Link>
            )}
            {user ? (
              <Link
                href={PROFILE_MENU.url}
                aria-current={isActive(PROFILE_MENU.url) ? 'page' : undefined}
                className={cn(
                  PC_LINK_CLASS,
                  isActive(PROFILE_MENU.url) ? PC_LINK_ACTIVE : PC_LINK_IDLE
                )}
              >
                {PROFILE_MENU.label}
              </Link>
            ) : (
              <Link
                href={loginHref}
                onClick={handleLogin}
                className={cn(PC_LINK_CLASS, PC_LINK_IDLE)}
              >
                로그인
              </Link>
            )}
          </nav>
        </div>
      </div>

      <div className="pc:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-5">
          <DuskBrand />
          <div className="flex items-center gap-2">
            {showAdminEntry && (
              <Link href={ADMIN_ENTRY_MENU.url} className={ADMIN_ENTRY_CLASS}>
                {ADMIN_ENTRY_MENU.label}
              </Link>
            )}
            {user ? (
              <Link
                href={PROFILE_MENU.url}
                aria-label={PROFILE_MENU.label}
                aria-current={isActive(PROFILE_MENU.url) ? 'page' : undefined}
                className={cn(
                  'inline-flex size-10 items-center justify-center rounded-full border transition-colors',
                  isActive(PROFILE_MENU.url)
                    ? 'border-ember text-dusk-ink-100'
                    : 'border-dusk-line text-dusk-ink-200'
                )}
              >
                <User size={19} />
              </Link>
            ) : (
              <Link
                href={loginHref}
                onClick={handleLogin}
                className="inline-flex h-10 items-center px-2 text-[15px] text-dusk-ink-300"
              >
                로그인
              </Link>
            )}
          </div>
        </div>

        <nav aria-label="메뉴" className="no-scrollbar flex h-11 overflow-x-auto px-3">
          {MOBILE_TABS.map((menu) => {
            const active = isActive(menu.url)
            return (
              <Link
                key={menu.url}
                href={menu.url}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center border-b-2 px-3 text-[15px] transition-colors',
                  active
                    ? 'border-b-ember text-dusk-ink-100'
                    : 'border-b-transparent text-dusk-ink-500'
                )}
              >
                {menu.shortLabel ?? menu.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
