'use client'

import { useEffect, useState } from 'react'

import { ADMIN_CONTAINER, ADMIN_ERROR_BANNER } from '@/components/admin/dashboard/adminStyles'
import SemesterRosterSection from '@/components/admin/semester/SemesterRosterSection'
import SemesterFrame from '@/components/admin/semester/SemesterFrame'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { readClubError } from '@/services/club/clubClient'
import { fetchSemesters } from '@/services/semester/semesterClient'
import type { SemesterCode, SemesterInfo } from '@/types/semester'
import { canManageMembers } from '@/utils/auth/role'

/** 보관된 지난 학기 명단. CORE 이상이 읽기만 한다. */
export default function SemestersPage() {
  const { apiClient } = useAuthenticatedApi()
  const { user } = useAuth()
  const [semesters, setSemesters] = useState<SemesterInfo[] | null>(null)
  const [selected, setSelected] = useState<SemesterCode | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)

  useEffect(() => {
    fetchSemesters(apiClient)
      .then((list) => {
        setSemesters(list)
        setSelected((prev) => prev ?? list.find((s) => s.status === 'CLOSED')?.code ?? null)
        setError(null)
      })
      .catch((err) => {
        if (isPermissionDenied(err)) setForbidden(true)
        setError(readClubError(err, '학기 정보를 불러오지 못했습니다.'))
      })
  }, [apiClient])

  if (forbidden) return <ForbiddenScreen />

  const current = semesters?.find((semester) => semester.status === 'ACTIVE')
  const closed = semesters?.filter((semester) => semester.status === 'CLOSED') ?? []
  const roster = closed.find((semester) => semester.code === selected)

  return (
    <SemesterFrame current="roster" currentLabel={current?.label}>
      <section className={ADMIN_CONTAINER}>
        {error ? (
          <p role="alert" className={ADMIN_ERROR_BANNER}>
            {error}
          </p>
        ) : null}

        {closed.length > 0 ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[13px] text-admin-ink-dim">지난 학기</span>
            {closed.map((semester) => (
              <button
                key={semester.code}
                type="button"
                aria-pressed={semester.code === selected}
                onClick={() => setSelected(semester.code)}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
                  semester.code === selected
                    ? 'border-admin-accent bg-admin-tag text-admin-ink'
                    : 'border-admin-line text-admin-ink-muted hover:border-admin-accent'
                }`}
              >
                {semester.label} · {semester.rosterCount}명
              </button>
            ))}
          </div>
        ) : null}
        {semesters && closed.length === 0 ? (
          <p className="mt-6 text-[14px] text-admin-ink-dim">아직 보관된 학기가 없습니다.</p>
        ) : null}
      </section>
      {roster ? (
        <SemesterRosterSection
          key={roster.code}
          semester={roster}
          showContacts={canManageMembers(user?.userRole, user?.team)}
        />
      ) : null}
    </SemesterFrame>
  )
}
