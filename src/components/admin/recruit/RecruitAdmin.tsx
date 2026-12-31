'use client'

import { useRouter, useSearchParams } from 'next/navigation'

import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_PAGE,
  ADMIN_TITLE
} from '@/components/admin/dashboard/adminStyles'
import { CoreFormEditor } from '@/components/admin/recruit/CoreFormEditor'
import { FormEditor } from '@/components/admin/recruit/FormEditor'
import { GuideEditor } from '@/components/admin/recruit/GuideEditor'
import { SchedulePanel } from '@/components/admin/recruit/SchedulePanel'
import { DUSK_CHIP, DUSK_CHIP_ACTIVE } from '@/components/ui/dusk/DuskForm'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'

const TABS = [
  { id: 'schedule', label: '모집 일정' },
  { id: 'core', label: '운영진 지원서' },
  { id: 'member', label: '부원 지원서' },
  { id: 'guide', label: '안내 문구' }
] as const

/**
 * 모집에 관한 설정을 한곳에서 고친다.
 *
 * 온보딩 관리와 달리 초안·발행이 없다. 저장하면 지원 화면과 서버 검증이 바로 새 값을 쓴다.
 */
export default function RecruitAdmin() {
  const { apiClient } = useAuthenticatedApi()
  const router = useRouter()
  const requestedTab = useSearchParams().get('tab')
  const tab = TABS.find(({ id }) => id === requestedTab)?.id ?? 'schedule'

  return (
    <main className={`${ADMIN_PAGE} ${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
      <p data-admin-reveal className={ADMIN_CAPTION}>
        Recruit
      </p>
      <h1 data-admin-reveal className={`${ADMIN_TITLE} mt-2`}>
        모집 관리
      </h1>
      <p className="mt-2 break-keep text-[13px] leading-[1.7] text-admin-ink-dim">
        저장하면 랜딩과 지원 화면에 바로 반영됩니다. 이미 제출된 지원서는 바뀌지 않습니다.
      </p>

      <nav aria-label="모집 관리 메뉴" className="mt-5 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? 'page' : undefined}
            onClick={() => router.replace(`/dashboard/recruit/?tab=${item.id}`, { scroll: false })}
            className={`${tab === item.id ? DUSK_CHIP_ACTIVE : DUSK_CHIP} px-4 py-2.5 text-sm`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* 탭을 옮겨도 저장하지 않은 내용이 남도록 숨기기만 한다. */}
      <div className="mt-6 max-w-[860px]">
        <div hidden={tab !== 'schedule'}>
          <SchedulePanel apiClient={apiClient} />
        </div>
        <div hidden={tab !== 'core'}>
          <CoreFormEditor apiClient={apiClient} />
        </div>
        <div hidden={tab !== 'member'}>
          <FormEditor recruitType="MEMBER" apiClient={apiClient} />
        </div>
        <div hidden={tab !== 'guide'}>
          <GuideEditor apiClient={apiClient} />
        </div>
      </div>
    </main>
  )
}
