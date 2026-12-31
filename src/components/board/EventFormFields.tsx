'use client'

import Image from 'next/image'
import { useRef } from 'react'

import { DUSK_INPUT, DUSK_OPTION, DUSK_SELECT, DuskField } from '@/components/ui/dusk/DuskForm'
import type { EventFields } from '@/hooks/useEventFields'
import type { EventOrganizingTeam } from '@/types/board'

const TEAM_OPTIONS = [
  { id: 'HQ', label: 'HQ' },
  { id: 'HR', label: 'HR' },
  { id: 'PR_DESIGN', label: 'PR/DESIGN' },
  { id: 'TECH', label: 'TECH' },
  { id: 'BD', label: 'BD' }
]

export interface EventFormFieldsProps {
  fields: EventFields
  /** 썸네일 버튼 문구. */
  thumbnailLabel: string
}

export function EventFormFields({ fields, thumbnailLabel }: EventFormFieldsProps) {
  const thumbnailInputRef = useRef<HTMLInputElement | null>(null)

  return (
    <>
      {/* color-scheme 을 어둡게 잡지 않으면 브라우저가 그리는 달력 아이콘이 검정으로
          나와 배경에 묻힌다. */}
      <div className="flex flex-wrap gap-4">
        <DuskField label="시작일" className="min-w-[150px] flex-1">
          <input
            type="date"
            value={fields.startDate}
            onChange={(event) => fields.setStartDate(event.target.value)}
            className={`${DUSK_INPUT} [color-scheme:dark]`}
          />
        </DuskField>
        <DuskField label="종료일" className="min-w-[150px] flex-1">
          <input
            type="date"
            value={fields.endDate}
            onChange={(event) => fields.setEndDate(event.target.value)}
            className={`${DUSK_INPUT} [color-scheme:dark]`}
          />
        </DuskField>
      </div>

      <DuskField label="주최 팀" className="max-w-[260px]">
        <select
          value={fields.organizingTeam}
          onChange={(event) => fields.setOrganizingTeam(event.target.value as EventOrganizingTeam)}
          className={DUSK_SELECT}
        >
          {TEAM_OPTIONS.map((option) => (
            <option key={option.id} value={option.id} className={DUSK_OPTION}>
              {option.label}
            </option>
          ))}
        </select>
      </DuskField>

      <div className="flex flex-col gap-[9px]">
        <span className="text-[13px] text-dusk-ink-700">썸네일</span>
        <input
          ref={thumbnailInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={fields.handleThumbnailSelect}
        />
        <button
          type="button"
          onClick={() => thumbnailInputRef.current?.click()}
          disabled={fields.thumbnailUploading}
          aria-busy={fields.thumbnailUploading}
          className="w-full rounded-xl border border-[rgba(240,234,228,0.22)] px-6 py-[15px] text-[15px] text-dusk-ink-100 transition-colors hover:border-[rgba(208,129,85,0.6)] hover:bg-[rgba(208,129,85,0.06)] disabled:opacity-50"
        >
          {fields.thumbnailUploading ? '업로드 중...' : thumbnailLabel}
        </button>
        {fields.thumbnailPreview && (
          <div className="relative mt-1 h-40 w-full overflow-hidden rounded-xl bg-dusk-slot">
            <Image src={fields.thumbnailPreview} alt="" fill className="object-cover" />
          </div>
        )}
      </div>
    </>
  )
}
