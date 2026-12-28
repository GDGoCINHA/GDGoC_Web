'use client'

import { useCallback, useEffect, useState } from 'react'

import LandingPreview from './LandingPreview'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { readClubError } from '@/services/club/clubClient'
import { SchedulePanel } from '@/components/admin/landing/SchedulePanel'
import {
  AboutPanel,
  ActivitiesPanel,
  ContactPanel,
  FaqPanel,
  HackathonsPanel,
  HeroPanel,
  PhotoStripPanel
} from '@/components/admin/landing/panels'
import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import { LANDING_CONTENT_FALLBACK, mergeLandingContent } from '@/constant/landingContent'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import {
  fetchLandingDraft,
  publishLandingContent,
  saveLandingDraft
} from '@/services/landing/landingClient'
import type { LandingContentDocument } from '@/types/landing'
import { cn } from '@/utils/cn'

type TabId = 'hero' | 'about' | 'strip' | 'activities' | 'schedule' | 'faq' | 'contact'

/** JSON 필드의 순서는 저장하는 서버에 따라 달라질 수 있지만, 배열 순서와 값은 그대로여야 한다. */
function sameContent(left: unknown, right: unknown): boolean {
  if (left === right) return true
  if (
    !left ||
    !right ||
    typeof left !== 'object' ||
    typeof right !== 'object' ||
    Array.isArray(left) !== Array.isArray(right)
  )
    return false
  return (
    Object.keys(left).length === Object.keys(right).length &&
    Object.entries(left).every(
      ([key, value]) =>
        Object.prototype.hasOwnProperty.call(right, key) &&
        sameContent(value, (right as Record<string, unknown>)[key])
    )
  )
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'hero', label: '히어로' },
  { id: 'about', label: '소개' },
  { id: 'strip', label: '활동 기록' },
  { id: 'activities', label: '활동' },
  { id: 'schedule', label: '모집 일정' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: '문의 · 학기' }
]

/**
 * 온보딩 콘텐츠 관리.
 *
 * 문서 전체를 화면이 들고 있다가 저장할 때 통째로 보낸다. 부분 저장을 하지 않는 이유는
 * 이 페이지가 항상 한 덩어리로 편집·발행되기 때문이다.
 *
 * 저장은 초안까지고, 방문자에게 나가려면 발행을 눌러야 한다. 모집 일정 탭만 예외로 즉시
 * 반영된다 — 그쪽은 화면 문구가 아니라 지원 창구를 여닫는 값이다.
 */
export default function LandingAdmin() {
  const { apiClient } = useAuthenticatedApi()

  const [preview, setPreview] = useState(false)
  const [tab, setTab] = useState<TabId>('hero')
  const [document, setDocument] = useState<LandingContentDocument>(LANDING_CONTENT_FALLBACK)
  const [loading, setLoading] = useState(true)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [forbidden, setForbidden] = useState(false)
  const [tabsOverflow, setTabsOverflow] = useState(false)

  /**
   * 탭 줄이 오른쪽으로 더 남아 있는지 잰다.
   *
   * ref 콜백으로 넘겨 붙는 순간과 스크롤할 때 모두 다시 잰다 — 마운트 직후 한 번만
   * 재면 탭 개수가 바뀌었을 때 표시가 틀어진다.
   */
  const measureTabs = useCallback((element: HTMLElement | null) => {
    if (!element) return
    setTabsOverflow(element.scrollLeft + element.clientWidth < element.scrollWidth - 1)
  }, [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    setLoadFailed(false)

    fetchLandingDraft(apiClient)
      .then((draft) => {
        // 서버에 아무것도 없으면 번들 기본값에서 시작한다. 빈 화면을 주면 처음 쓰는
        // 사람이 모든 탭을 전부 채워야 한다.
        //
        // 있더라도 통째로 갈아끼우지 않는다 — 소개·문의·학기 라벨이 늘기 전에 저장된
        // 초안에는 그 칸이 없어서, 그대로 넣으면 편집 화면이 빈 값으로 깨진다.
        if (alive && draft) setDocument(mergeLandingContent(draft))
      })
      .catch((err) => {
        if (!alive) return
        if (isPermissionDenied(err)) setForbidden(true)
        else setLoadFailed(true)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [apiClient])

  const change = useCallback((next: LandingContentDocument) => {
    setDocument(next)
    setDirty(true)
    setMessage(null)
  }, [])

  const handleSave = async () => {
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      await saveLandingDraft(apiClient, document)
      const saved = await fetchLandingDraft(apiClient).catch(() => null)
      if (!saved || !sameContent(document, saved)) {
        setError(
          '저장 요청 후 서버에서 같은 내용을 확인하지 못했습니다. 발행 전에 새 탭에서 초안을 확인해 주세요.'
        )
        return
      }
      setDirty(false)
      setMessage(
        '저장한 초안을 서버에서 다시 확인했습니다. 홈페이지에 반영하려면 발행을 눌러 주세요.'
      )
    } catch (err) {
      setError(readClubError(err, '저장에 실패했습니다. 입력값을 확인해 주세요.'))
    } finally {
      setBusy(false)
    }
  }

  const handlePublish = async () => {
    if (dirty && !window.confirm('저장하지 않은 변경이 있습니다. 마지막 저장본을 발행할까요?')) {
      return
    }
    if (!window.confirm('지금 초안을 방문자에게 내보냅니다. 계속할까요?')) return

    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      await publishLandingContent(apiClient)
      setMessage('발행했습니다. 온보딩을 새로 열면 반영된 내용이 보입니다.')
    } catch (err) {
      setError(readClubError(err, '발행에 실패했습니다.'))
    } finally {
      setBusy(false)
    }
  }

  const counts: Record<TabId, string> = {
    hero: '문구',
    about: `${document.about.values.length}칸`,
    strip: '사진 ' + (document.photoStrip.length + 2) + ' · 행사 ' + document.hackathons.length,
    activities: `${document.activities.length}개`,
    schedule: '2종',
    faq: `${document.faqs.length}개`,
    contact: document.semesterLabel
  }

  if (forbidden) return <ForbiddenScreen />

  if (loadFailed)
    return (
      <main className="px-6 py-20 text-center">
        <p role="alert">저장된 초안을 불러오지 못했습니다.</p>
        <button className={DUSK_GHOST_BUTTON} onClick={() => window.location.reload()}>
          다시 불러오기
        </button>
      </main>
    )
  if (loading) {
    return (
      <main className="min-h-screen px-6 py-16 text-center">
        <p className="text-[15px] text-dusk-ink-800">불러오는 중...</p>
      </main>
    )
  }

  return (
    <main className="gdg-page pb-24 pt-14 mobile:pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-5">
        <div>
          <h1 className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.26] tracking-[-0.03em]">
            온보딩 콘텐츠 관리
          </h1>
          <p className="mt-3 text-sm text-dusk-ink-700">
            {tab === 'schedule'
              ? '모집 일정은 기간을 저장하면 바로 적용됩니다.'
              : '초안은 미리보기로 확인할 수 있어요. 발행하면 홈페이지에 반영됩니다.'}
          </p>
        </div>
        {tab !== 'schedule' && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setPreview(true)} className={DUSK_GHOST_BUTTON}>
              미리보기
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={busy}
              className={DUSK_GHOST_BUTTON}
            >
              {busy ? '처리 중...' : dirty ? '초안 저장 *' : '초안 저장'}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={busy}
              className={DUSK_PRIMARY_BUTTON}
            >
              발행
            </button>
          </div>
        )}
      </div>
      {preview && <LandingPreview draft={document} onClose={() => setPreview(false)} />}

      {message && (
        <p role="status" className="mt-5 text-sm text-signal-ok">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-5 text-sm text-signal-err">
          {error}
        </p>
      )}

      <div className="mt-9 flex flex-wrap gap-8 pc:flex-nowrap">
        {/* 좁은 화면에서는 가로로 흐르는 탭 줄이 된다. 사이드바를 세로로 두면 본문이 밀린다. */}
        <div className="relative w-full shrink-0 pc:w-[220px]">
          <nav
            ref={measureTabs}
            onScroll={(event) => measureTabs(event.currentTarget)}
            className="flex w-full flex-row gap-2 overflow-x-auto pb-1 pc:flex-col pc:overflow-visible pc:pb-0"
          >
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cn(
                  'flex shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm transition-colors pc:shrink',
                  tab === item.id
                    ? 'bg-blue/15 text-ember'
                    : 'text-dusk-ink-500 hover:text-dusk-ink-100'
                )}
              >
                <span>{item.label}</span>
                <span className="text-[11px] text-dusk-ink-800">{counts[item.id]}</span>
              </button>
            ))}
          </nav>

          {/* 좁은 화면에서는 끝이 잘린다. 잘린 글자만 보이면 더 있는 줄
              모르고 지나치므로, 오른쪽에 그라데이션을 덮어 옆으로 더 있다고 알린다.
              끝까지 밀면 사라진다 — 남아 있으면 없는 탭이 있다고 거짓말하는 셈이다. */}
          {tabsOverflow && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-dusk-base to-transparent pc:hidden"
            />
          )}
        </div>

        <div className="min-w-0 flex-1" inert={busy}>
          {tab === 'hero' && (
            <HeroPanel document={document} onChange={change} apiClient={apiClient} />
          )}
          {tab === 'about' && (
            <AboutPanel document={document} onChange={change} apiClient={apiClient} />
          )}
          {tab === 'strip' && (
            <div className="flex flex-col gap-14">
              <PhotoStripPanel document={document} onChange={change} apiClient={apiClient} />
              <HackathonsPanel document={document} onChange={change} apiClient={apiClient} />
            </div>
          )}
          {tab === 'activities' && (
            <ActivitiesPanel document={document} onChange={change} apiClient={apiClient} />
          )}

          {tab === 'schedule' && <SchedulePanel apiClient={apiClient} />}
          {tab === 'faq' && (
            <FaqPanel document={document} onChange={change} apiClient={apiClient} />
          )}
          {tab === 'contact' && (
            <ContactPanel document={document} onChange={change} apiClient={apiClient} />
          )}
        </div>
      </div>
    </main>
  )
}
