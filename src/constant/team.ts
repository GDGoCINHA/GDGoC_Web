export const TEAM_VALUES = ['TECH', 'PR_DESIGN', 'HR', 'BD', 'HQ'] as const

export type TeamValue = (typeof TEAM_VALUES)[number]

export const CORE_TEAM_VALUES: TeamValue[] = ['HR', 'BD', 'TECH', 'PR_DESIGN']

export const TEAM_LABEL_MAP: Record<TeamValue, string> = {
  TECH: 'TECH',
  PR_DESIGN: 'PR·DESIGN',
  HR: 'HR',
  BD: 'BD',
  HQ: 'HQ'
}

/** 운영진 지원서 없이 지정되었거나 지난 학기에서 이어서 하는 운영진. */
export const AUTO_ASSIGNED_LABEL = '자동할당/이월'

export const getTeamLabel = (team?: string | null): string => {
  if (!team) return ''
  return TEAM_LABEL_MAP[team as TeamValue] ?? team
}
