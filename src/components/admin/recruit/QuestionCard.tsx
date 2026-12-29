'use client'

import type { ClipboardEvent } from 'react'

import { ListRow } from '@/components/admin/landing/ListRow'
import { changeQuestionType, QUESTION_TYPE_LABEL } from '@/components/admin/recruit/questionDraft'
import {
  DuskField,
  DUSK_CHECKBOX,
  DUSK_INPUT,
  DUSK_OPTION,
  DUSK_SELECT
} from '@/components/ui/dusk/DuskForm'
import type { RecruitQuestion, RecruitQuestionType } from '@/types/recruitForm'
import { cn } from '@/utils/cn'
import { CHOICE_TYPES, TEXT_TYPES } from '@/utils/recruitForm'

const MAX_TEXT_LENGTH = 3000

const toNumberOrNull = (text: string, max: number): number | null => {
  const value = Number.parseInt(text, 10)
  return Number.isNaN(value) || value < 1 ? null : Math.min(value, max)
}

/** 선택지 앞의 표시. 지원자가 하나를 고르는지 여럿을 고르는지 한눈에 보인다. */
function OptionMark({ type, index }: { type: RecruitQuestionType; index: number }) {
  if (type === 'DROPDOWN') {
    return <span className="w-4 shrink-0 text-center text-sm text-dusk-ink-700">{index + 1}</span>
  }
  return (
    <span
      aria-hidden
      className={cn(
        'size-4 shrink-0 border border-dusk-ink-700',
        type === 'MULTI_CHOICE' ? 'rounded-[4px]' : 'rounded-full'
      )}
    />
  )
}

function OptionsEditor({
  question,
  onChange
}: {
  question: RecruitQuestion
  onChange: (options: string[]) => void
}) {
  const options = question.options ?? []

  /** 여러 줄을 붙여 넣으면 줄마다 선택지로 나눈다. */
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>, index: number) => {
    const lines = event.clipboardData
      .getData('text')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length < 2) return
    event.preventDefault()
    const before = options.slice(0, index + (options[index] ? 1 : 0))
    onChange([...before, ...lines, ...options.slice(index + 1)])
  }

  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[13px] text-dusk-ink-700">선택지</span>
      {options.map((option, index) => (
        // 선택지는 값이 곧 내용이라 따로 열쇠가 없다. 순서로 잡아야 입력 중에 칸이 바뀌지 않는다.
        <div key={index} className="flex items-center gap-2.5">
          <OptionMark type={question.type} index={index} />
          <input
            type="text"
            value={option}
            maxLength={100}
            aria-label={`선택지 ${index + 1}`}
            placeholder={`선택지 ${index + 1}`}
            onPaste={(event) => handlePaste(event, index)}
            onChange={(event) =>
              onChange(options.map((item, at) => (at === index ? event.target.value : item)))
            }
            className={cn(DUSK_INPUT, 'min-w-0 flex-1 py-2.5')}
          />
          <button
            type="button"
            aria-label={`선택지 ${index + 1} 삭제`}
            disabled={options.length === 1}
            onClick={() => onChange(options.filter((_, at) => at !== index))}
            className="shrink-0 px-2 py-1 text-lg text-dusk-ink-700 transition-colors hover:text-signal-err disabled:opacity-30"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...options, ''])}
        className="self-start text-sm text-ember transition-colors hover:text-dusk-ink-100"
      >
        + 선택지 추가
      </button>
    </div>
  )
}

export function QuestionCard({
  question,
  index,
  total,
  onChange,
  onMove,
  onDuplicate,
  onRemove
}: {
  question: RecruitQuestion
  index: number
  total: number
  onChange: (question: RecruitQuestion) => void
  onMove: (from: number, to: number) => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const patch = (next: Partial<RecruitQuestion>) => onChange({ ...question, ...next })

  return (
    <ListRow
      index={index}
      total={total}
      onMove={onMove}
      onDuplicate={onDuplicate}
      onRemove={onRemove}
      showNumber
    >
      <div id={`question-${question.id}`} className="flex scroll-mt-28 flex-col gap-[18px]">
        <div className="grid gap-[18px] pc:grid-cols-[1fr_220px]">
          <DuskField label="질문" required>
            <input
              type="text"
              value={question.label}
              maxLength={200}
              onChange={(event) => patch({ label: event.target.value })}
              placeholder="질문을 입력해 주세요."
              className={DUSK_INPUT}
            />
          </DuskField>
          <DuskField label="답변 유형">
            <select
              value={question.type}
              onChange={(event) =>
                onChange(changeQuestionType(question, event.target.value as RecruitQuestionType))
              }
              className={DUSK_SELECT}
            >
              {Object.entries(QUESTION_TYPE_LABEL).map(([type, label]) => (
                <option key={type} value={type} className={DUSK_OPTION}>
                  {label}
                </option>
              ))}
            </select>
          </DuskField>
        </div>

        <DuskField label="설명 (선택)">
          <input
            type="text"
            value={question.helpText ?? ''}
            maxLength={500}
            onChange={(event) => patch({ helpText: event.target.value || null })}
            placeholder="입력칸 아래에 작게 보이는 안내"
            className={DUSK_INPUT}
          />
        </DuskField>

        {CHOICE_TYPES.includes(question.type) ? (
          <OptionsEditor question={question} onChange={(options) => patch({ options })} />
        ) : null}

        <div className="flex flex-wrap items-end gap-x-6 gap-y-4 border-t border-t-[rgba(240,234,228,0.10)] pt-4">
          <label className="flex cursor-pointer items-center gap-2.5 py-2.5 text-sm text-dusk-ink-300">
            <input
              type="checkbox"
              checked={question.required}
              onChange={(event) => patch({ required: event.target.checked })}
              className={DUSK_CHECKBOX}
            />
            필수 질문
          </label>
          {TEXT_TYPES.includes(question.type) ? (
            <label className="flex items-center gap-2.5 text-sm text-dusk-ink-300">
              최대 글자 수
              <input
                type="number"
                min={1}
                max={MAX_TEXT_LENGTH}
                value={question.maxLength ?? ''}
                onChange={(event) =>
                  patch({ maxLength: toNumberOrNull(event.target.value, MAX_TEXT_LENGTH) })
                }
                className={cn(DUSK_INPUT, 'w-[104px] py-2.5')}
              />
            </label>
          ) : null}
          {question.type === 'MULTI_CHOICE' ? (
            <label className="flex items-center gap-2.5 text-sm text-dusk-ink-300">
              최대 선택 수
              <input
                type="number"
                min={1}
                max={question.options?.length}
                value={question.maxSelections ?? ''}
                placeholder="제한 없음"
                onChange={(event) =>
                  patch({
                    maxSelections: toNumberOrNull(event.target.value, question.options?.length ?? 1)
                  })
                }
                className={cn(DUSK_INPUT, 'w-[124px] py-2.5')}
              />
            </label>
          ) : null}
        </div>
      </div>
    </ListRow>
  )
}
