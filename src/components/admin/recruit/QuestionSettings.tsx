'use client'

import type { ClipboardEvent, ReactNode } from 'react'

import { TextField } from '@/components/admin/recruit/fields'
import { DUSK_INPUT, DUSK_OPTION, DUSK_SELECT } from '@/components/ui/dusk/DuskForm'
import { formatKoreanDate } from '@/constant/recruitSchedule'
import { useInterviewDates } from '@/hooks/useInterviewDates'
import type { RecruitScale, RecruitTimeSlots } from '@/types/recruitForm'
import { cn } from '@/utils/cn'
import { listSlotTimes } from '@/utils/recruitForm'

export type ItemMark = 'circle' | 'square' | 'number'

function Mark({ mark, index }: { mark: ItemMark; index: number }) {
  if (mark === 'number') {
    return <span className="w-4 shrink-0 text-center text-sm text-dusk-ink-700">{index + 1}</span>
  }
  return (
    <span
      aria-hidden
      className={cn(
        'size-4 shrink-0 border border-dusk-ink-700',
        mark === 'square' ? 'rounded-[4px]' : 'rounded-full'
      )}
    />
  )
}

/** 선택지나 표의 행·열을 한 줄에 하나씩 고친다. */
export function ItemsEditor({
  label,
  mark,
  items,
  onChange
}: {
  label: string
  mark: ItemMark
  items: string[]
  onChange: (items: string[]) => void
}) {
  /** 여러 줄을 붙여 넣으면 줄마다 항목으로 나눈다. */
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>, index: number) => {
    const lines = event.clipboardData
      .getData('text')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length < 2) return
    event.preventDefault()
    const before = items.slice(0, index + (items[index] ? 1 : 0))
    onChange([...before, ...lines, ...items.slice(index + 1)])
  }

  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[13px] text-dusk-ink-700">{label}</span>
      {items.map((item, index) => (
        // 항목은 값이 곧 내용이라 따로 열쇠가 없다. 순서로 잡아야 입력 중에 칸이 바뀌지 않는다.
        <div key={index} className="flex items-center gap-2.5">
          <Mark mark={mark} index={index} />
          <input
            type="text"
            value={item}
            maxLength={100}
            aria-label={`${label} ${index + 1}`}
            placeholder={`${label} ${index + 1}`}
            onPaste={(event) => handlePaste(event, index)}
            onChange={(event) =>
              onChange(items.map((current, at) => (at === index ? event.target.value : current)))
            }
            className={cn(DUSK_INPUT, 'min-w-0 flex-1 py-2.5')}
          />
          <button
            type="button"
            aria-label={`${label} ${index + 1} 삭제`}
            disabled={items.length === 1}
            onClick={() => onChange(items.filter((_, at) => at !== index))}
            className="shrink-0 px-2 py-1 text-lg text-dusk-ink-700 transition-colors hover:text-signal-err disabled:opacity-30"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="self-start text-sm text-ember transition-colors hover:text-dusk-ink-100"
      >
        + {label} 추가
      </button>
    </div>
  )
}

function SelectField<T extends string | number>({
  label,
  value,
  options,
  format = String,
  onChange
}: {
  label: string
  value: T
  options: T[]
  format?: (option: T) => ReactNode
  onChange: (value: T) => void
}) {
  // 목록에 없는 저장값도 그대로 보인다. 빠뜨리면 고치지 않은 값이 다른 값처럼 보인다.
  const choices = options.includes(value) ? options : [value, ...options]
  return (
    <label className="flex items-center gap-2.5 text-sm text-dusk-ink-300">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(choices[event.target.selectedIndex])}
        className={cn(DUSK_SELECT, 'w-auto py-2.5')}
      >
        {choices.map((option) => (
          <option key={option} value={option} className={DUSK_OPTION}>
            {format(option)}
          </option>
        ))}
      </select>
    </label>
  )
}

const SCALE_ENDS = [2, 3, 4, 5, 6, 7, 8, 9, 10]

export function ScaleEditor({
  scale,
  fixedStart,
  onChange
}: {
  scale: RecruitScale
  /** 별점은 늘 1부터 시작한다. */
  fixedStart: boolean
  onChange: (scale: RecruitScale) => void
}) {
  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {fixedStart ? null : (
          <SelectField
            label="시작"
            value={scale.min}
            options={[0, 1]}
            onChange={(min) => onChange({ ...scale, min })}
          />
        )}
        <SelectField
          label={fixedStart ? '별 개수' : '끝'}
          value={scale.max}
          options={SCALE_ENDS}
          onChange={(max) => onChange({ ...scale, max })}
        />
      </div>
      <div className="grid gap-[18px] pc:grid-cols-2">
        <TextField
          label={`${scale.min}의 설명 (선택)`}
          value={scale.minLabel ?? ''}
          maxLength={50}
          onChange={(minLabel) => onChange({ ...scale, minLabel: minLabel || null })}
        />
        <TextField
          label={`${scale.max}의 설명 (선택)`}
          value={scale.maxLabel ?? ''}
          maxLength={50}
          onChange={(maxLabel) => onChange({ ...scale, maxLabel: maxLabel || null })}
        />
      </div>
    </div>
  )
}

/** 하루의 끝까지 고를 수 있어야 해서 24:00 을 더한다. */
const HALF_HOURS = [...listSlotTimes({ start: '00:00', end: '24:00', minutes: 30 }), '24:00']
const SLOT_MINUTES = [10, 15, 20, 30, 60]

export function TimeSlotsEditor({
  timeSlots,
  onChange
}: {
  timeSlots: RecruitTimeSlots
  onChange: (timeSlots: RecruitTimeSlots) => void
}) {
  const { dates } = useInterviewDates()
  const toLabel = (date: string) => formatKoreanDate(`${date}T00:00:00+09:00`)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <SelectField
          label="시작"
          value={timeSlots.start}
          options={HALF_HOURS.slice(0, -1)}
          onChange={(start) => onChange({ ...timeSlots, start })}
        />
        <SelectField
          label="종료"
          value={timeSlots.end}
          options={HALF_HOURS.slice(1)}
          onChange={(end) => onChange({ ...timeSlots, end })}
        />
        <SelectField
          label="간격"
          value={timeSlots.minutes}
          options={SLOT_MINUTES}
          format={(minutes) => `${minutes}분`}
          onChange={(minutes) => onChange({ ...timeSlots, minutes })}
        />
      </div>
      <p className="text-[13px] leading-[1.7] text-dusk-ink-700">
        {dates.length > 0
          ? `날짜는 「모집 일정」의 면접 기간을 따릅니다: ${toLabel(dates[0])} ~ ${toLabel(dates[dates.length - 1])}`
          : '「모집 일정」에서 면접 기간을 정해야 지원자가 고를 수 있습니다. 정하기 전에는 비운 채 접수됩니다.'}
      </p>
    </div>
  )
}
