import type { UserRoleValue } from '@/types/profile'

export const ROLE_ORDER: UserRoleValue[] = ['GUEST', 'MEMBER', 'CORE', 'LEAD', 'ORGANIZER', 'ADMIN']

const rankOf = (role: string | undefined | null): number => {
  const index = ROLE_ORDER.indexOf((role ?? 'GUEST') as UserRoleValue)
  return index === -1 ? 0 : index
}

/** 권한을 가진 사람. `userRole` 은 직책이고 `admin` 은 직책과 별개인 최고 권한이다. */
export type RoleHolder = {
  userRole?: string | null
  admin?: boolean
}

/** 직책만 비교한다. ADMIN 권한은 보지 않으므로 화면을 여닫는 판정에는 `hasAtLeast` 를 쓴다. */
export const isPositionAtLeast = (
  position: string | undefined | null,
  minimumRole: UserRoleValue
): boolean => rankOf(position) >= rankOf(minimumRole)

/** 권한 등급. ADMIN 이면 직책과 무관하게 최고 권한이다 — 서버 User.getAuthority 와 같다. */
export const authorityOf = (holder: RoleHolder | undefined | null): UserRoleValue =>
  holder?.admin ? 'ADMIN' : ROLE_ORDER[rankOf(holder?.userRole)]

export const hasAtLeast = (
  holder: RoleHolder | undefined | null,
  minimumRole: UserRoleValue
): boolean => rankOf(authorityOf(holder)) >= rankOf(minimumRole)

/** 직책과 ADMIN 을 함께 적는다. 예: `LEAD + ADMIN`. 관리자 로그인 계정은 직책이 없어 `ADMIN` 만 적는다. */
export const formatRole = (position: string | undefined | null, admin?: boolean): string =>
  [position === 'ADMIN' && admin ? null : position, admin ? 'ADMIN' : null]
    .filter(Boolean)
    .join(' + ')

/**
 * 운영진 대시보드(`/dashboard`)에 들어갈 수 있는 최소 역할.
 * 대시보드 가드와 헤더의 「운영」 버튼이 같이 본다 — 따로 적으면 버튼은 보이는데 열면 막히는 일이 생긴다.
 */
export const DASHBOARD_MIN_ROLE: UserRoleValue = 'CORE'

export const canOpenDashboard = (holder: RoleHolder | undefined | null): boolean =>
  hasAtLeast(holder, DASHBOARD_MIN_ROLE)

/**
 * 운영진 지원서를 볼 수 있는 최소 역할 — 서버 RecruitCoreAdminController 와 같은 규칙이다.
 * 지원자의 연락처와 심사 메모가 있어 CORE 는 HR 팀이어도 볼 수 없다.
 */
export const CORE_APPLICATION_MIN_ROLE: UserRoleValue = 'LEAD'

/**
 * 부원 정보를 고칠 수 있는가 — 서버 LEAD_OR_HR_RULE 과 같은 규칙이다.
 * CORE 는 조회만 되므로 쓰기 버튼은 이 판정으로 막는다.
 */
export const canManageMembers = (
  holder: (RoleHolder & { team?: string | null }) | undefined | null
): boolean => hasAtLeast(holder, 'LEAD') || (hasAtLeast(holder, 'CORE') && holder?.team === 'HR')

/** 운영진 지원서의 팀 질문을 고칠 수 있는지 — 서버 RecruitDocumentAdminController 와 같은 규칙이다. */
export const canEditTeamQuestions = (
  holder: (RoleHolder & { team?: string | null }) | undefined | null,
  team: string
): boolean =>
  hasAtLeast(holder, 'ORGANIZER') || (hasAtLeast(holder, 'LEAD') && holder?.team === team)
