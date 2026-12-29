'use client'

import { ListRow } from '@/components/admin/landing/ListRow'
import {
  changeQuestionType,
  listQuestionTypes,
  QUESTION_TYPE_LABEL
} from '@/components/admin/recruit/questionDraft'
import {
  type ItemMark,
  ItemsEditor,
  ScaleEditor,
  TimeSlotsEditor
} from '@/components/admin/recruit/QuestionSettings'
import {
  DuskField,
  DUSK_CHECKBOX,
  DUSK_INPUT,
  DUSK_OPTION,
  DUSK_SELECT
} from '@/components/ui/dusk/DuskForm'
import type { RecruitType } from '@/types/landing.admin'
import type { RecruitQuestion, RecruitQuestionType } from '@/types/recruitForm'
import { cn } from '@/utils/cn'
import { canAllowOther, needsSetting } from '@/utils/recruitForm'

const MAX_TEXT_LENGTH = 3000
const MAX_FILES = 5

const toNumberOrNull = (text: string, max: number): number | null => {
  const value = Number.parseInt(text, 10)
  return Number.isNaN(value) || value < 1 ? null : Math.min(value, max)
}

/** 선택지 앞의 표시. 지원자가 하나를 고르는지 여럿을 고르는지 한눈에 보인다. */
const OPTION_MARK: Partial<Record<RecruitQuestionType, ItemMark>> = {
  DROPDOWN: 'number',
  MULTI_CHOICE: 'square',
  MULTI_GRID: 'square'
}

export function QuestionCard({
  recruitType,
  question,
  index,
  total,
  onChange,
  onMove,
  onDuplicate,
  onRemove
}: {
  recruitType: RecruitType
  question: RecruitQuestion
  index: number
  total: number
  onChange: (question: RecruitQuestion) => void
  onMove: (from: number, to: number) => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const isGrid = needsSetting(question.type, 'rows')
  const choiceCount = (question.options?.length ?? 0) + (question.allowOther ? 1 : 0)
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
              {listQuestionTypes(recruitType).map((type) => (
                <option key={type} value={type} className={DUSK_OPTION}>
                  {QUESTION_TYPE_LABEL[type]}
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

        {question.rows ? (
          <ItemsEditor
            label="행"
            mark="number"
            items={question.rows}
            onChange={(rows) => patch({ rows })}
          />
        ) : null}
        {question.options ? (
          <ItemsEditor
            label={isGrid ? '열' : '선택지'}
            mark={OPTION_MARK[question.type] ?? 'circle'}
            items={question.options}
            onChange={(options) => patch({ options })}
          />
        ) : null}
        {question.scale ? (
          <ScaleEditor
            scale={question.scale}
            fixedStart={question.type === 'RATING'}
            onChange={(scale) => patch({ scale })}
          />
        ) : null}
        {question.timeSlots ? (
          <TimeSlotsEditor
            timeSlots={question.timeSlots}
            onChange={(timeSlots) => patch({ timeSlots })}
          />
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
          {canAllowOther(question.type) ? (
            <label className="flex cursor-pointer items-center gap-2.5 py-2.5 text-sm text-dusk-ink-300">
              <input
                type="checkbox"
                checked={question.allowOther}
                onChange={(event) => patch({ allowOther: event.target.checked })}
                className={DUSK_CHECKBOX}
              />
              「기타」 직접 입력
            </label>
          ) : null}
          {needsSetting(question.type, 'maxFiles') ? (
            <label className="flex items-center gap-2.5 text-sm text-dusk-ink-300">
              최대 파일 수
              <input
                type="number"
                min={1}
                max={MAX_FILES}
                value={question.maxFiles ?? 1}
                onChange={(event) =>
                  patch({ maxFiles: toNumberOrNull(event.target.value, MAX_FILES) ?? 1 })
                }
                className={cn(DUSK_INPUT, 'w-[84px] py-2.5')}
              />
              <span className="text-[13px] text-dusk-ink-700">파일당 10MB</span>
            </label>
          ) : null}
          {needsSetting(question.type, 'maxLength') ? (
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
                max={choiceCount}
                value={question.maxSelections ?? ''}
                placeholder="제한 없음"
                onChange={(event) =>
                  patch({
                    maxSelections: toNumberOrNull(event.target.value, choiceCount)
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
