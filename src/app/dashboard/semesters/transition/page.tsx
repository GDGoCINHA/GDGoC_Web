'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState, type ReactNode } from 'react'

import {
  ADMIN_ACCENT_BUTTON,
  ADMIN_CELL_SELECT,
  ADMIN_CONTAINER,
  ADMIN_ERROR_BANNER,
  ADMIN_GHOST_BUTTON
} from '@/components/admin/dashboard/adminStyles'
import SemesterFrame from '@/components/admin/semester/SemesterFrame'
import SemesterStaffPicker, {
  type NextStaff
} from '@/components/admin/semester/SemesterStaffPicker'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { getTeamLabel } from '@/constant/team'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { readClubError } from '@/services/club/clubClient'
import { fetchTransitionPreview, transitionSemester } from '@/services/semester/semesterClient'
import type {
  PreviousRole,
  SemesterTransitionPreview,
  SemesterTransitionResult
} from '@/types/semester'

const PREVIOUS_ROLE_OPTIONS: { value: PreviousRole; label: string }[] = [
  { value: 'GUEST', label: '활동 안 함 (명단에서 제외)' },
  { value: 'MEMBER', label: 'MEMBER' },
  { value: 'CORE', label: 'CORE' },
  { value: 'LEAD', label: 'LEAD' }
]

const formatCounts = (counts: Partial<Record<string, number>>): string =>
  Object.entries(counts)
    .map(([role, count]) => `${role} ${count}명`)
    .join(' · ') || '없음'

function Step({
  no,
  title,
  note,
  children
}: {
  no: number
  title: string
  note: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border border-admin-line-soft bg-admin-card p-[22px] shadow-admin">
      <div>
        <h2 className="text-[17px] font-semibold">
          <span className="mr-2 text-admin-accent">{no}</span>
          {title}
        </h2>
        <p className="mt-1 break-keep text-[13px] leading-[1.6] text-admin-ink-soft">{note}</p>
      </div>
      {children}
    </section>
  )
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-[200px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[14px] mobile:grid-cols-1">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-admin-ink-dim">{label}</dt>
          <dd className="break-keep">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * 학기 전환. 이전 학기에서 새 학기로 넘어갈 때 필요한 일을 이 화면에서 모두 한다.
 *
 * 고른 값은 실행할 때 한 번에 적용된다. 그 전에는 아무것도 바뀌지 않는다. 되돌리는 버튼은 없다.
 */
export default function SemesterTransitionPage() {
  const { apiClient } = useAuthenticatedApi()
  const [preview, setPreview] = useState<SemesterTransitionPreview | null>(null)
  const [staff, setStaff] = useState<NextStaff[]>([])
  const [previousRoles, setPreviousRoles] = useState<Record<number, PreviousRole>>({})
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [result, setResult] = useState<SemesterTransitionResult | null>(null)

  const load = useCallback(
    () =>
      fetchTransitionPreview(apiClient)
        .then((next) => {
          setPreview(next)
          setError(null)
        })
        .catch((err) => {
          setError(readClubError(err, '전환 정보를 불러오지 못했습니다.'))
          return err
        }),
    [apiClient]
  )

  useEffect(() => {
    void load().then((err) => {
      // 처음 여는 조회가 막혔을 때만 화면을 바꾼다. 새로고침에서 막히면 고르던 값을 지킨다.
      if (err && isPermissionDenied(err)) setForbidden(true)
    })
  }, [load])

  if (forbidden) return <ForbiddenScreen />

  if (result) {
    return (
      <SemesterFrame current="transition" currentLabel={result.to.label}>
        <div className={`${ADMIN_CONTAINER} pt-5`}>
          <div
            role="status"
            className="flex flex-col items-start gap-4 rounded-[20px] border border-admin-line-soft bg-admin-card p-[22px] shadow-admin"
          >
            <h2 className="text-[17px] font-semibold">{result.to.label}학기로 전환했습니다</h2>
            <p className="break-keep text-[14px] leading-[1.6] text-admin-ink-soft">
              {result.from.label}학기 명단 {result.rosterCount}명을 보관했습니다. 이제 「온보딩
              관리」에서 {result.to.label} 부원 모집 기간과 학기 표기를 바꿔 주세요.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/dashboard/semesters/" className={ADMIN_GHOST_BUTTON}>
                보관된 명단 보기
              </Link>
              <Link href="/dashboard/landing/" className={ADMIN_ACCENT_BUTTON}>
                온보딩 관리로 이동
              </Link>
            </div>
          </div>
        </div>
      </SemesterFrame>
    )
  }

  if (!preview) {
    return (
      <SemesterFrame current="transition">
        <div className={`${ADMIN_CONTAINER} pt-5 text-[14px] text-admin-ink-dim`}>
          {error ? (
            <p role="alert" className={ADMIN_ERROR_BANNER}>
              {error}
            </p>
          ) : (
            '불러오는 중…'
          )}
        </div>
      </SemesterFrame>
    )
  }

  const from = preview.from.label
  const to = preview.to.label
  const todos = [
    {
      label: `${to} 운영진 지원서 심사`,
      count: preview.undecidedCoreApplicationCount,
      note: '전환한 뒤에도 합격 처리할 수 있습니다.',
      href: '/dashboard/core/application/'
    },
    {
      label: '소모임 완주 확정',
      count: preview.unconfirmedClubCount,
      note: '전환한 뒤에는 확정할 수 없습니다.',
      href: '/dashboard/club/'
    },
    {
      label: '소모임 활동 기록 검토',
      count: preview.pendingClubActivityCount,
      note: '전환한 뒤에는 검토할 수 없습니다.',
      href: '/dashboard/club/review/'
    }
  ]
  const designatedIds = new Set(staff.map((person) => person.userId))

  const run = async () => {
    if (typed.trim() !== to) return
    setBusy(true)
    setError(null)
    try {
      setResult(
        await transitionSemester(apiClient, {
          from: preview.from.code,
          to: preview.to.code,
          staff: staff.map(({ userId, role, team }) => ({ userId, role, team })),
          // 미리보기를 새로 받으면 대상이 바뀔 수 있다. 지금도 이전 역할이 비어 있는 사람만 보낸다.
          previousRoles: preview.accepted
            .filter((person) => !person.roleBefore && previousRoles[person.userId])
            .map(({ userId }) => ({ userId, role: previousRoles[userId] }))
        })
      )
    } catch (err) {
      setError(
        readClubError(err, '전환 결과를 확인하지 못했습니다. 새로고침해 현재 학기를 확인해 주세요.')
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <SemesterFrame current="transition" currentLabel={from}>
      <div className={`${ADMIN_CONTAINER} flex flex-col gap-4 pt-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="break-keep text-[14px] text-admin-ink-soft">
            {from} → {to}. 마지막에 실행하기 전까지는 아무것도 바뀌지 않습니다.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void load()}
            className={ADMIN_GHOST_BUTTON}
          >
            새로고침
          </button>
        </div>

        <Step no={1} title="먼저 끝낼 일" note="남아 있어도 전환할 수 있습니다.">
          <ul className="flex flex-col gap-2.5">
            {todos.map((todo) => (
              <li
                key={todo.label}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]"
              >
                <span className="min-w-[200px]">{todo.label}</span>
                {todo.count > 0 ? (
                  <>
                    <span className="text-admin-accent">{todo.count}건 남음</span>
                    <span className="break-keep text-[13px] text-admin-ink-dim">{todo.note}</span>
                    <Link href={todo.href} className="text-[13px] text-admin-ink-muted underline">
                      처리하러 가기
                    </Link>
                  </>
                ) : (
                  <span className="text-admin-ok">완료</span>
                )}
              </li>
            ))}
          </ul>
        </Step>

        <Step
          no={2}
          title="멤버 처리"
          note={`새 학기 운영진을 뺀 부원과 운영진이 미가입(GUEST) 상태가 됩니다. ${to}에 다시 지원하고 회비를 내면 MEMBER가 됩니다.`}
        >
          <Facts
            rows={[
              ['GUEST가 되는 사람', formatCounts(preview.demoted)],
              ['역할이 유지되는 사람', formatCounts(preview.kept)]
            ]}
          />
          {staff.length > 0 ? (
            <p className="text-[13px] text-admin-ink-dim">
              아래에서 직접 지정한 {staff.length}명은 이 인원에서 빠집니다.
            </p>
          ) : null}
        </Step>

        <Step
          no={3}
          title="운영진 이동"
          note={`${to} 합격자는 CORE가 됩니다. LEAD와 지원 없이 이어서 활동할 CORE는 직접 지정해 주세요.`}
        >
          <div>
            <h3 className="text-[14px] font-semibold">
              {to} 합격자 ({preview.accepted.length}명)
            </h3>
            {preview.accepted.length === 0 ? (
              <p className="mt-2 text-[13px] text-admin-ink-dim">합격 처리한 사람이 없습니다.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {preview.accepted.map((person) => (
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
                          : [person.roleAfter, getTeamLabel(person.team)]
                              .filter(Boolean)
                              .join(' · ')}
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
                            disabled={busy}
                            value={previousRoles[person.userId] ?? ''}
                            onChange={(e) => {
                              const value = e.target.value as PreviousRole | ''
                              setPreviousRoles((prev) => {
                                const next = { ...prev }
                                if (value) next[person.userId] = value
                                else delete next[person.userId]
                                return next
                              })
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
          <SemesterStaffPicker staff={staff} disabled={busy} onChange={setStaff} />
        </Step>

        <Step
          no={4}
          title="데이터 정리"
          note={`${from} 데이터는 지우지 않고 보관합니다. 명단·지원서·출석·소모임은 운영진만 볼 수 있고 아무도 고칠 수 없습니다.`}
        >
          <Facts
            rows={[
              [
                `${from} 명단 보관`,
                `약 ${preview.rosterCount}명${
                  preview.paidWithoutAccountCount > 0
                    ? ` (가입하지 않은 납부자 ${preview.paidWithoutAccountCount}명 포함)`
                    : ''
                }`
              ],
              ['지원서 · 출석', '수정 잠금'],
              [
                '공지사항 · 자유게시판',
                '그대로 유지하고 쓴 학기를 표시합니다. 공지 수정은 새 학기 운영진만, 자유게시판 수정은 작성자가 계속 할 수 있습니다.'
              ],
              ['닫는 소모임 기수', preview.closingClubTerms.join(', ') || '없음'],
              ['새로 여는 소모임 기수', `${to}학기`]
            ]}
          />
        </Step>

        <Step
          no={5}
          title="실행"
          note="위 내용을 한 번에 적용합니다. 되돌리는 버튼이 없으니 먼저 DB를 백업해 주세요."
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex flex-wrap items-center gap-2.5 text-[14px]">
              <span>
                실행하려면 <b>{to}</b> 입력
              </span>
              <input
                type="text"
                value={typed}
                disabled={busy}
                onChange={(e) => setTyped(e.target.value)}
                className="w-[140px] rounded-full border border-admin-line bg-admin-base px-4 py-2 text-[14px] mobile:text-base text-admin-ink outline-none focus:border-admin-accent"
              />
            </label>
            <button
              type="button"
              disabled={busy || typed.trim() !== to}
              onClick={() => void run()}
              className={ADMIN_ACCENT_BUTTON}
            >
              {busy ? '처리 중…' : `${to}로 전환`}
            </button>
          </div>
          {error ? (
            <p role="alert" className="text-[14px] text-signal-err">
              {error}
            </p>
          ) : null}
        </Step>
      </div>
    </SemesterFrame>
  )
}
