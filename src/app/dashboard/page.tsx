'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'

import { ADMIN_TOPICS, type AdminScreen } from '@/constant/navigation/adminNav'
import { useAuth } from '@/hooks/useAuth'
import type { UserRoleValue } from '@/types/profile'
import { authorityOf, hasAtLeast } from '@/utils/auth/role'
import { visibleTopics } from '@/utils/navigation'

/** 표시 순서대로 번호를 새로 매긴 화면. 걸러진 뒤에야 정해지므로 별도 타입이다. */
type NumberedScreen = AdminScreen & { no: string }

type VisibleGroup = {
  id: string
  label: string
  note: string
  screens: NumberedScreen[]
}

/** 권한 기준 셀렉트에 세울 후보. 내 등급 이하만 남긴다. */
const VIEW_ROLES: UserRoleValue[] = ['CORE', 'LEAD', 'ORGANIZER', 'ADMIN']

const TOTAL_COUNT = ADMIN_TOPICS.reduce((n, topic) => n + topic.screens.length, 0)

const roleNote = ({ minRole, teams }: AdminScreen) =>
  teams ? `${minRole} · ${teams.join(' · ')}` : `${minRole} 이상`

export default function DashboardIndexPage() {
  const { user } = useAuth()
  const myRole = authorityOf(user)
  const myTeam = user?.team ?? null

  const [query, setQuery] = useState('')
  const [viewRole, setViewRole] = useState<UserRoleValue | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  /**
   * 셀렉트는 내 등급 이하만 고를 수 있다. 위를 고를 수 있으면 눌러도 못 들어가는
   * 페이지가 목록에 뜬다 — 서버가 막아 주더라도 화면이 거짓말을 하게 된다.
   */
  const roleOptions = useMemo(
    () => VIEW_ROLES.filter((role) => hasAtLeast({ userRole: myRole }, role)),
    [myRole]
  )

  const effectiveRole = viewRole ?? myRole

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/') return
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return
      event.preventDefault()
      searchRef.current?.focus()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const { groups, visibleCount } = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    const result: VisibleGroup[] = []
    let no = 0

    visibleTopics(ADMIN_TOPICS, { userRole: effectiveRole, team: myTeam }).forEach((topic) => {
      const screens = topic.screens
        .filter((screen) =>
          [topic.label, screen.label, screen.description, ...(screen.keywords ?? [])]
            .join(' ')
            .toLowerCase()
            .includes(keyword)
        )
        .map((screen) => {
          no += 1
          return { ...screen, no: String(no).padStart(2, '0') }
        })

      if (screens.length > 0) {
        result.push({ id: topic.id, label: topic.label, note: topic.note, screens })
      }
    })

    return { groups: result, visibleCount: no }
  }, [effectiveRole, myTeam, query])

  return (
    <div className="min-h-screen bg-admin-base pb-12 font-pretendard text-admin-ink">
      <section className="mx-auto w-full max-w-[1120px] px-[clamp(20px,5vw,44px)] pt-[clamp(24px,3vw,40px)]">
        <p data-admin-reveal className="text-[12px] uppercase tracking-[0.14em] text-admin-ink-dim">
          Admin Dashboard
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h1 className="break-keep text-[clamp(24px,2.8vw,34px)] font-semibold leading-[1.2] tracking-[-0.03em]">
            관리 페이지 바로가기
          </h1>
          <p className="break-keep border-l border-admin-rule pl-3 text-[14px] leading-[1.6] text-admin-ink-muted">
            자주 쓰는 대시보드 하위 페이지를 한 곳에서 바로 이동할 수 있습니다.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1120px] px-[clamp(20px,5vw,44px)] pt-5">
        <div className="flex flex-wrap items-center gap-3.5">
          <label className="flex min-w-0 flex-1 basis-[320px] items-center gap-2.5 rounded-full border border-admin-line bg-admin-card px-4 py-2.5 shadow-admin transition duration-[250ms] focus-within:border-admin-accent focus-within:shadow-admin-ring">
            <span aria-hidden="true" className="text-[14px] text-admin-ink-dim">
              ⌕
            </span>
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="페이지 검색  ( / 키로 이동 )"
              className="min-w-0 flex-1 border-0 bg-transparent text-[15px] mobile:text-base text-admin-ink outline-none"
            />
          </label>

          {roleOptions.length > 1 ? (
            <label className="flex items-center gap-2.5 rounded-full border border-admin-line bg-admin-card px-4 py-2.5">
              <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">권한 기준</span>
              <select
                value={effectiveRole}
                onChange={(event) => setViewRole(event.target.value as UserRoleValue)}
                className="cursor-pointer border-0 bg-transparent text-[15px] mobile:text-base text-admin-ink outline-none"
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role} className="bg-admin-card text-admin-ink">
                    {role}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <span className="whitespace-nowrap text-[13px] text-admin-ink-dim">
            {TOTAL_COUNT}개 중 {visibleCount}개
          </span>
        </div>
      </section>

      {groups.length === 0 ? (
        <p className="mx-auto w-full max-w-[1120px] px-[clamp(20px,5vw,44px)] py-16 text-[15px] text-admin-ink-dim">
          조건에 맞는 페이지가 없습니다.
        </p>
      ) : null}

      {/* 한눈에 훑을 수 있게 넓은 화면에서는 주제를 2열로 흘린다. */}
      <div className="mx-auto w-full max-w-[1120px] gap-6 px-[clamp(20px,5vw,44px)] pt-6 pc:columns-2">
        {groups.map((group) => (
          <section key={group.id} className="mb-5 break-inside-avoid">
            <div className="flex items-baseline gap-3">
              <h2 data-admin-reveal className="text-[17px] font-semibold tracking-[-0.025em]">
                {group.label}
              </h2>
              <span data-admin-reveal className="break-keep text-[12px] text-admin-ink-dim">
                {group.note}
              </span>
            </div>
            <div className="mt-2.5 flex flex-col gap-2">
              {group.screens.map((screen) => (
                <Link
                  key={screen.href}
                  href={screen.href}
                  data-admin-reveal
                  className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-admin-line-soft bg-admin-card p-3.5 shadow-admin outline-0 transition-[transform,box-shadow,border-color] duration-[350ms] ease-[cubic-bezier(.22,.61,.36,1)] hover:-translate-y-[3px] hover:border-admin-line-accent hover:shadow-admin-lift focus-visible:-translate-y-[3px] focus-visible:border-admin-accent focus-visible:shadow-admin-ring-strong"
                >
                  <span className="grid size-8 place-items-center rounded-[11px] bg-admin-badge text-[13px] font-semibold tabular-nums text-admin-badge-ink">
                    {screen.no}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold tracking-[-0.025em] text-admin-ink">
                      {screen.label}
                    </span>
                    <span className="mt-0.5 block break-keep text-[13px] leading-[1.5] text-admin-ink-soft">
                      {screen.description}
                    </span>
                  </span>
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <span className="rounded-full bg-admin-tag px-2.5 py-1 text-[11px] tracking-[0.04em] text-admin-tag-ink mobile:hidden">
                      {roleNote(screen)}
                    </span>
                    <span aria-hidden="true" className="text-[15px] text-admin-accent">
                      →
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mx-auto mt-8 flex w-full max-w-[1120px] flex-wrap justify-between gap-4 border-t border-admin-line-soft px-[clamp(20px,5vw,44px)] pt-4">
        <span className="break-keep text-[13px] text-admin-ink-dim">
          권한 기준을 바꾸면 그 등급이 볼 수 있는 페이지만 남습니다.
        </span>
        <span className="break-keep text-[13px] text-admin-ink-dim">GDGoC INHA · 내부 운영용</span>
      </footer>
    </div>
  )
}
