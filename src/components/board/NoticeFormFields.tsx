import { DUSK_OPTION, DUSK_SELECT, DuskField } from '@/components/ui/dusk/DuskForm'
import { NOTICE_CATEGORY_LABEL, type NoticeCategory } from '@/types/notice'

const CATEGORY_OPTIONS = Object.keys(NOTICE_CATEGORY_LABEL) as NoticeCategory[]

export interface NoticeCategoryFieldProps {
  value: NoticeCategory | ''
  onChange: (value: NoticeCategory) => void
}

export function NoticeCategoryField({ value, onChange }: NoticeCategoryFieldProps) {
  return (
    <DuskField label="분류" className="max-w-[260px]">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as NoticeCategory)}
        className={DUSK_SELECT}
      >
        <option value="" className={DUSK_OPTION}>
          분류를 선택하세요
        </option>
        {CATEGORY_OPTIONS.map((option) => (
          <option key={option} value={option} className={DUSK_OPTION}>
            {NOTICE_CATEGORY_LABEL[option]}
          </option>
        ))}
      </select>
    </DuskField>
  )
}

export interface NoticePublishFieldProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}

/** 임시저장은 별도 status 가 아니라 isPublished=false 하나로 표현된다. */
export function NoticePublishField({ checked, onChange, label }: NoticePublishFieldProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-dusk-ink-400">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-[17px] cursor-pointer accent-ember"
      />
      {label}
    </label>
  )
}
