'use client'

import { useState } from 'react'

import {
  ADMIN_CELL_SELECT,
  ADMIN_GHOST_BUTTON,
  ADMIN_SEARCH_FIELD,
  ADMIN_SEARCH_INPUT
} from '@/components/admin/dashboard/adminStyles'
import { getTeamLabel, TEAM_VALUES } from '@/constant/team'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { readClubError } from '@/services/club/clubClient'
import type { UserRoleValue } from '@/types/profile'
import type { NextStaffRole, StaffTeam } from '@/types/semester'
import { formatRole, isPositionAtLeast } from '@/utils/auth/role'

export type NextStaff = {
  userId: number
  name: string
  studentId: string
  role: NextStaffRole
  team: StaffTeam
}

type UserSummary = {
  id: number
  name: string
  studentId: string
  userRole: UserRoleValue
  admin?: boolean
  team?: StaffTeam | null
}

/** 새 학기 CORE·LEAD 지정. 여기서는 고르기만 하고, 전환을 실행할 때 함께 적용된다. */
export default function SemesterStaffPicker({
  staff,
  disabled,
  onChange
}: {
  staff: NextStaff[]
  disabled: boolean
  onChange: (next: NextStaff[]) => void
}) {
  const { apiClient } = useAuthenticatedApi()
  const [q, setQ] = useState('')
  const [results, setResults] = useState<UserSummary[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = async () => {
    if (!q.trim() || searching) return
    setSearching(true)
    setError(null)
    try {
      const { data } = await apiClient.get('/admin/users', {
        params: { q: q.trim(), page: 0, size: 10, sort: 'name', dir: 'ASC' }
      })
      const users: UserSummary[] = data?.data?.content ?? []
      // ORGANIZER 는 전환해도 직책이 유지되어 지정할 수 없다.
      setResults(users.filter((user) => !isPositionAtLeast(user.userRole, 'ORGANIZER')))
    } catch (err) {
      setError(readClubError(err, '유저를 찾지 못했습니다.'))
    } finally {
      setSearching(false)
    }
  }

  const add = (user: UserSummary) => {
    onChange([
      ...staff,
      {
        userId: user.id,
        name: user.name,
        studentId: user.studentId,
        role: 'CORE',
        team: user.team ?? 'HQ'
      }
    ])
    setResults(null)
    setQ('')
  }

  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-2.5">
      <legend className="mb-2 text-[14px] font-semibold">직접 지정 ({staff.length}명)</legend>
      {staff.map((person) => (
        <div key={person.userId} className="flex flex-wrap items-center gap-2.5 text-[14px]">
          <span className="min-w-[150px]">
            {person.name}{' '}
            <span className="text-[12px] tabular-nums text-admin-ink-dim">{person.studentId}</span>
          </span>
          <span className="w-[110px]">
            <select
              aria-label={`${person.name} 역할`}
              value={person.role}
              onChange={(e) =>
                onChange(
                  staff.map((item) =>
                    item.userId === person.userId
                      ? { ...item, role: e.target.value as NextStaffRole }
                      : item
                  )
                )
              }
              className={ADMIN_CELL_SELECT}
            >
              <option value="CORE">CORE</option>
              <option value="LEAD">LEAD</option>
            </select>
          </span>
          <span className="w-[140px]">
            <select
              aria-label={`${person.name} 팀`}
              value={person.team}
              onChange={(e) =>
                onChange(
                  staff.map((item) =>
                    item.userId === person.userId
                      ? { ...item, team: e.target.value as StaffTeam }
                      : item
                  )
                )
              }
              className={ADMIN_CELL_SELECT}
            >
              {TEAM_VALUES.map((team) => (
                <option key={team} value={team}>
                  {getTeamLabel(team)}
                </option>
              ))}
            </select>
          </span>
          <button
            type="button"
            onClick={() => onChange(staff.filter((item) => item.userId !== person.userId))}
            className={ADMIN_GHOST_BUTTON}
          >
            빼기
          </button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2.5">
        <label className={ADMIN_SEARCH_FIELD}>
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void search()
            }}
            placeholder="운영진으로 지정할 사람 이름"
            aria-label="운영진으로 지정할 사람 이름"
            className={ADMIN_SEARCH_INPUT}
          />
        </label>
        <button
          type="button"
          disabled={searching}
          aria-busy={searching}
          onClick={() => void search()}
          className={ADMIN_GHOST_BUTTON}
        >
          찾기
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-[13px] text-signal-err">
          {error}
        </p>
      ) : null}
      {results?.length === 0 ? (
        <p className="text-[13px] text-admin-ink-dim">지정할 수 있는 사람이 없습니다.</p>
      ) : null}
      {results?.map((user) => (
        <div key={user.id} className="flex flex-wrap items-center gap-2.5 text-[14px]">
          <span className="min-w-[220px]">
            {user.name}{' '}
            <span className="text-[12px] tabular-nums text-admin-ink-dim">
              {user.studentId} · {formatRole(user.userRole, user.admin)}
              {user.team ? ` · ${getTeamLabel(user.team)}` : ''}
            </span>
          </span>
          <button
            type="button"
            disabled={staff.some((person) => person.userId === user.id)}
            onClick={() => add(user)}
            className={ADMIN_GHOST_BUTTON}
          >
            추가
          </button>
        </div>
      ))}
    </fieldset>
  )
}
