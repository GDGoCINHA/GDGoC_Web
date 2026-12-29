import { ADMIN_CELL_SELECT } from '@/components/admin/dashboard/adminStyles'
import { getTeamLabel } from '@/constant/team'
import type { AcceptedStaff, PreviousRole } from '@/types/semester'

export type PreviousRoles = Record<number, PreviousRole>

const PREVIOUS_ROLE_OPTIONS: { value: PreviousRole; label: string }[] = [
  { value: 'GUEST', label: '활동 안 함 (명단에서 제외)' },
  { value: 'MEMBER', label: 'MEMBER' },
  { value: 'CORE', label: 'CORE' },
  { value: 'LEAD', label: 'LEAD' }
]

/**
 * 새 학기 운영진 합격자와 전환 뒤 역할.
 *
 * 합격 전 역할이 기록되지 않은 사람은 지난 학기 명단에 남길 역할을 여기서 고른다.
 */
export default function AcceptedStaffList({
  from,
  to,
  accepted,
  designatedIds,
  previousRoles,
  disabled,
  onChange
}: {
  from: string
  to: string
  accepted: AcceptedStaff[]
  /** 직접 지정한 사람. 합격자여도 지정한 역할을 따른다. */
  designatedIds: Set<number>
  previousRoles: PreviousRoles
  disabled: boolean
  onChange: (next: PreviousRoles) => void
}) {
  return (
    <div>
      <h3 className="text-[14px] font-semibold">
        {to} 합격자 ({accepted.length}명)
      </h3>
      {accepted.length === 0 ? (
        <p className="mt-2 text-[13px] text-admin-ink-dim">합격 처리한 사람이 없습니다.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {accepted.map((person) => (
            <li
              key={person.userId}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]"
            >
              <span className="min-w-[90px]">{person.name}</span>
              <span className="min-w-[150px] text-admin-ink-soft">
                {designatedIds.has(person.userId)
                  ? '아래 지정을 따름'
                  : person.roleAfter === 'GUEST'
                    ? 'GUEST (역할이 내려가 있음)'
                    : [person.roleAfter, getTeamLabel(person.team)].filter(Boolean).join(' · ')}
              </span>
              {person.roleBefore ? (
                <span className="text-[13px] text-admin-ink-dim">
                  {from} {person.roleBefore}
                </span>
              ) : (
                <label className="flex flex-wrap items-center gap-2 text-[13px] text-admin-accent">
                  {from} 역할 기록 없음
                  <span className="w-[230px]">
                    <select
                      aria-label={`${person.name} 이전 역할`}
                      disabled={disabled}
                      value={previousRoles[person.userId] ?? ''}
                      onChange={(e) => {
                        const value = e.target.value as PreviousRole | ''
                        const next = { ...previousRoles }
                        if (value) next[person.userId] = value
                        else delete next[person.userId]
                        onChange(next)
                      }}
                      className={ADMIN_CELL_SELECT}
                    >
                      <option value="">선택 안 함 (지금 역할로 남김)</option>
                      {PREVIOUS_ROLE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </span>
                </label>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
