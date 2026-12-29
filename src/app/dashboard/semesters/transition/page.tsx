'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'

import { useAction } from '@/hooks/useAction'
import {
  ADMIN_ACCENT_BUTTON,
  ADMIN_CONTAINER,
  ADMIN_ERROR_BANNER,
  ADMIN_GHOST_BUTTON
} from '@/components/admin/dashboard/adminStyles'
import AcceptedStaffList, {
  type PreviousRoles
} from '@/components/admin/semester/AcceptedStaffList'
import SemesterFrame from '@/components/admin/semester/SemesterFrame'
import SemesterStaffPicker, {
  type NextStaff
} from '@/components/admin/semester/SemesterStaffPicker'
import TransitionDone from '@/components/admin/semester/TransitionDone'
import TransitionStep, { Facts } from '@/components/admin/semester/TransitionStep'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { readClubError } from '@/services/club/clubClient'
import { fetchTransitionPreview, transitionSemester } from '@/services/semester/semesterClient'
import type { SemesterTransitionPreview, SemesterTransitionResult } from '@/types/semester'

const formatCounts = (counts: Partial<Record<string, number>>): string =>
  Object.entries(counts)
    .map(([role, count]) => `${role} ${count}명`)
    .join(' · ') || '없음'

/**
 * 학기 전환. 이전 학기에서 새 학기로 넘어갈 때 필요한 일을 이 화면에서 모두 한다.
 *
 * 고른 값은 실행할 때 한 번에 적용된다. 그 전에는 아무것도 바뀌지 않는다. 되돌리는 버튼은 없다.
 */
export default function SemesterTransitionPage() {
  const { apiClient } = useAuthenticatedApi()
  const [preview, setPreview] = useState<SemesterTransitionPreview | null>(null)
  const [staff, setStaff] = useState<NextStaff[]>([])
  const [previousRoles, setPreviousRoles] = useState<PreviousRoles>({})
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const refresh = useAction()
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [result, setResult] = useState<SemesterTransitionResult | null>(null)

  const load = useCallback(
    () =>
      fetchTransitionPreview(apiClient).then((next) => {
        setPreview(next)
        setError(null)
      }),
    [apiClient]
  )

  useEffect(() => {
    load().catch((err) => {
      // 처음 여는 조회가 막혔을 때만 화면을 바꾼다. 새로고침에서 막히면 고르던 값을 지킨다.
      if (isPermissionDenied(err)) setForbidden(true)
      setError(readClubError(err, '전환 정보를 불러오지 못했습니다.'))
    })
  }, [load])

  if (forbidden) return <ForbiddenScreen />

  if (result) {
    return (
      <SemesterFrame current="transition" currentLabel={result.to.label}>
        <div className={`${ADMIN_CONTAINER} pt-5`}>
          <TransitionDone result={result} />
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
            disabled={busy || refresh.busy}
            aria-busy={refresh.busy}
            onClick={() =>
              void refresh.run('refresh', load, {
                success: '최신 정보로 바꿨습니다.',
                failure: '전환 정보를 불러오지 못했습니다.'
              })
            }
            className={ADMIN_GHOST_BUTTON}
          >
            새로고침
          </button>
        </div>

        <TransitionStep no={1} title="먼저 끝낼 일" note="남아 있어도 전환할 수 있습니다.">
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
        </TransitionStep>

        <TransitionStep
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
        </TransitionStep>

        <TransitionStep
          no={3}
          title="운영진 이동"
          note={`${to} 합격자는 CORE가 됩니다. LEAD와 지원 없이 이어서 활동할 CORE는 직접 지정해 주세요. 현재 운영진은 ${to} 모집에 지원할 수 없습니다. 지정한 사람은 새 학기 멤버 명단에 자동으로 들어갑니다.`}
        >
          <AcceptedStaffList
            from={from}
            to={to}
            accepted={preview.accepted}
            designatedIds={new Set(staff.map((person) => person.userId))}
            previousRoles={previousRoles}
            disabled={busy}
            onChange={setPreviousRoles}
          />
          <SemesterStaffPicker staff={staff} disabled={busy} onChange={setStaff} />
        </TransitionStep>

        <TransitionStep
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
        </TransitionStep>

        <TransitionStep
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
              disabled={busy || refresh.busy || typed.trim() !== to}
              aria-busy={busy}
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
        </TransitionStep>
      </div>
    </SemesterFrame>
  )
}
