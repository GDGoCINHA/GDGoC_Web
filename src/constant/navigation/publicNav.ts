import type { GdgMenuLink } from '@/components/ui/design-system/GdgSiteNav.types'

/**
 * 공개 화면(게시판·소모임·내 정보·지원)이 함께 쓰는 상단 메뉴. 적힌 순서가 화면 순서다.
 *
 * 페이지마다 메뉴를 따로 넘기지 않는다 — 화면을 옮길 때 항목과 순서가 바뀐다.
 * 메뉴를 늘릴 때는 여기 한 곳만 고친다.
 */
export const PUBLIC_MENUS: GdgMenuLink[] = [
  { label: '공지사항', url: '/board/notices/', shortLabel: '공지' },
  { label: '행사게시판', url: '/board/events/', shortLabel: '행사' },
  { label: '자유게시판', url: '/board/free/', shortLabel: '자유' },
  { label: '소모임', url: '/club/' },
  { label: '지원하기', url: '/recruit/', shortLabel: '지원' }
]

/** 모바일 탭 줄에만 있다. PC 에서는 로고가 맡는다. */
export const HOME_MENU: GdgMenuLink = { label: '홈', url: '/' }

/** 모든 헤더의 오른쪽 끝. `운영 → 내 정보(비로그인은 로그인)` 순서로 놓는다. */
export const ADMIN_ENTRY_MENU: GdgMenuLink = { label: '운영', url: '/dashboard/' }
export const PROFILE_MENU: GdgMenuLink = { label: '내 정보', url: '/profile/' }
