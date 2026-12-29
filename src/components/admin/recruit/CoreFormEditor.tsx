'use client'

import type { AxiosInstance } from 'axios'
import { useState } from 'react'

import { FormEditor } from '@/components/admin/recruit/FormEditor'
import { TeamFormEditor } from '@/components/admin/recruit/TeamFormEditor'
import { DUSK_CHIP, DUSK_CHIP_ACTIVE } from '@/components/ui/dusk/DuskForm'
import { CORE_TEAM_VALUES, getTeamLabel, type TeamValue } from '@/constant/team'
import { useAuth } from '@/hooks/useAuth'
import { canEditTeamQuestions } from '@/utils/auth/role'

type Section = 'COMMON' | TeamValue

const SECTIONS: Section[] = ['COMMON', ...CORE_TEAM_VALUES]

/** 운영진 지원서. 모두에게 묻는 공통 질문과 희망 팀에 따라 달라지는 팀 질문을 나눠 고친다. */
export function CoreFormEditor({ apiClient }: { apiClient: AxiosInstance }) {
  const { user } = useAuth()
  const [section, setSection] = useState<Section>('COMMON')
  // 한 번 연 칸은 계속 둔다. 다른 칸을 보고 와도 저장하지 않은 내용이 남는다.
  const [opened, setOpened] = useState<Section[]>(['COMMON'])

  const open = (next: Section) => {
    setSection(next)
    setOpened((prev) => (prev.includes(next) ? prev : [...prev, next]))
  }

  return (
    <div className="flex flex-col gap-7">
      <nav aria-label="운영진 지원서 구분" className="flex flex-wrap gap-2">
        {SECTIONS.map((item) => (
          <button
            key={item}
            type="button"
            aria-current={section === item ? 'true' : undefined}
            onClick={() => open(item)}
            className={section === item ? DUSK_CHIP_ACTIVE : DUSK_CHIP}
          >
            {item === 'COMMON' ? '공통 질문' : `${getTeamLabel(item)} 팀`}
          </button>
        ))}
      </nav>

      {opened.map((item) => (
        <div key={item} hidden={section !== item}>
          {item === 'COMMON' ? (
            <FormEditor recruitType="CORE" apiClient={apiClient} />
          ) : (
            <TeamFormEditor
              team={item}
              canEdit={canEditTeamQuestions(user?.userRole, user?.team, item)}
              apiClient={apiClient}
            />
          )}
        </div>
      ))}
    </div>
  )
}
