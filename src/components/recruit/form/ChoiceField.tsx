'use client'

import { useState } from 'react'

import { toast } from '@/lib/toast'
import { DUSK_CHIP, DUSK_CHIP_ACTIVE, DUSK_INPUT } from '@/components/ui/dusk/DuskForm'
import { cn } from '@/utils/cn'
import { MAX_OTHER_LENGTH } from '@/utils/recruitForm'

export const chipClass = (active: boolean) =>
  cn(active ? DUSK_CHIP_ACTIVE : DUSK_CHIP, 'whitespace-normal break-keep text-left')

/**
 * 하나 또는 여러 개를 고르는 버튼 묶음.
 *
 * 고른 값은 늘 목록으로 주고받는다. 선택지에 없는 값은 「기타」에 직접 적은 답이다.
 */
export function ChoiceField({
  options,
  selected,
  multiple = false,
  allowOther = false,
  maxSelections,
  onChange
}: {
  options: string[]
  selected: string[]
  multiple?: boolean
  allowOther?: boolean
  maxSelections?: number | null
  onChange: (selected: string[]) => void
}) {
  const known = selected.filter((item) => options.includes(item))
  const other = selected.find((item) => !options.includes(item)) ?? ''
  const [otherOpen, setOtherOpen] = useState(Boolean(other))

  /** 넘치면 담지 않고 알린다. 조용히 무시하면 왜 안 되는지 알 수 없다. */
  const isFull = () => {
    if (!multiple || !maxSelections || known.length + (otherOpen ? 1 : 0) < maxSelections) {
      return false
    }
    toast.info(`최대 ${maxSelections}개까지 선택할 수 있습니다.`)
    return true
  }

  const toggle = (option: string) => {
    if (!multiple) {
      setOtherOpen(false)
      onChange([option])
      return
    }
    const rest = otherOpen && other ? [other] : []
    if (known.includes(option)) {
      onChange([...known.filter((item) => item !== option), ...rest])
    } else if (!isFull()) {
      onChange([...known, option, ...rest])
    }
  }

  const toggleOther = () => {
    if (!otherOpen && isFull()) return
    setOtherOpen(!otherOpen)
    onChange(multiple ? known : [])
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={known.includes(option)}
            onClick={() => toggle(option)}
            className={chipClass(known.includes(option))}
          >
            {option}
          </button>
        ))}
        {allowOther ? (
          <button
            type="button"
            aria-pressed={otherOpen}
            onClick={toggleOther}
            className={chipClass(otherOpen)}
          >
            기타
          </button>
        ) : null}
      </div>
      {otherOpen ? (
        <input
          type="text"
          value={other}
          maxLength={MAX_OTHER_LENGTH}
          aria-label="기타 답변"
          placeholder="직접 입력해 주세요."
          onChange={(event) => onChange([...(multiple ? known : []), event.target.value])}
          className={DUSK_INPUT}
        />
      ) : null}
    </div>
  )
}
