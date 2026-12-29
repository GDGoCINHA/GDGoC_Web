import type { ReactNode } from 'react'

import { ChoiceField } from '@/components/recruit/form/ChoiceField'
import { FileField } from '@/components/recruit/form/FileField'
import { InterviewTimeField } from '@/components/recruit/form/InterviewTimeField'
import { ScaleField } from '@/components/recruit/form/ScaleField'
import {
  DuskField,
  DUSK_CHECKBOX,
  DUSK_INPUT,
  DUSK_OPTION,
  DUSK_SELECT,
  DUSK_TEXTAREA
} from '@/components/ui/dusk/DuskForm'
import type {
  RecruitAnswerValue,
  RecruitQuestion,
  RecruitQuestionType,
  RecruitUploadedFile
} from '@/types/recruitForm'
import { cn } from '@/utils/cn'
import { isFileAnswer, isGridAnswer } from '@/utils/recruitForm'

/** 이보다 긴 답을 받는 칸은 처음부터 크게 보여준다. */
const TALL_TEXTAREA_LENGTH = 300

const ERROR_BORDER = 'border-[rgba(196,88,74,0.6)]'

/** 입력칸이 하나인 유형. 나머지는 버튼 묶음이라 `<label>` 로 감싸면 안 된다. */
const SINGLE_CONTROL_TYPES: RecruitQuestionType[] = [
  'SHORT_TEXT',
  'LONG_TEXT',
  'LINK',
  'DROPDOWN',
  'DATE',
  'TIME'
]

type Props = {
  question: RecruitQuestion
  value?: RecruitAnswerValue
  error?: string
  /** 면접 가능 일시에서 고를 날짜(`2027-01-10`). */
  interviewDates: string[]
  /** 파일을 올린다. 미리보기에서는 주지 않는다. */
  upload?: (file: File) => Promise<RecruitUploadedFile>
  onChange: (value: RecruitAnswerValue) => void
}

const toStrings = (value?: RecruitAnswerValue): string[] => {
  if (typeof value === 'string') return [value]
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

function AgreementField({ question, value, error, onChange }: Props) {
  return (
    <div className="flex flex-col gap-[9px]">
      <label className="flex cursor-pointer items-start gap-2.5 rounded-[14px] border border-[rgba(240,234,228,0.12)] px-[18px] py-4">
        <input
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
          className={cn(DUSK_CHECKBOX, 'mt-[3px]')}
        />
        <span className="text-[15px] leading-[1.7] text-dusk-ink-400">
          {question.label}
          {question.required ? <span className="text-signal-err"> *</span> : null}
        </span>
      </label>
      {error ? (
        <span className="text-[13px] text-signal-err">※ {error}</span>
      ) : question.helpText ? (
        <span className="text-[13px] text-dusk-ink-800">{question.helpText}</span>
      ) : null}
    </div>
  )
}

/** 표. 좁은 화면에서 옆으로 넘치지 않게 행마다 버튼 묶음으로 푼다. */
function GridField({ question, value, onChange }: Props) {
  const answer = isGridAnswer(value) ? value : {}
  const multiple = question.type === 'MULTI_GRID'

  return (
    <div className="flex flex-col divide-y divide-[rgba(240,234,228,0.10)] rounded-[14px] border border-[rgba(240,234,228,0.12)] px-4">
      {(question.rows ?? []).map((row) => (
        <div key={row} role="group" aria-label={row} className="flex flex-col gap-2.5 py-4">
          <span className="text-[15px] text-dusk-ink-200">{row}</span>
          <ChoiceField
            options={question.options ?? []}
            selected={[answer[row] ?? []].flat()}
            multiple={multiple}
            onChange={(selected) =>
              onChange({ ...answer, [row]: multiple ? selected : selected[0] })
            }
          />
        </div>
      ))}
    </div>
  )
}

function renderControl({
  question,
  value,
  error,
  interviewDates,
  upload,
  onChange
}: Props): ReactNode {
  const text = typeof value === 'string' ? value : ''
  const maxLength = question.maxLength ?? undefined
  const inputClass = cn(DUSK_INPUT, error && ERROR_BORDER)
  const counter = (
    <span className="self-end text-[13px] text-dusk-ink-800">
      {text.length} / {maxLength}
    </span>
  )

  switch (question.type) {
    case 'SHORT_TEXT':
      return (
        <>
          <input
            type="text"
            value={text}
            maxLength={maxLength}
            onChange={(event) => onChange(event.target.value)}
            placeholder="내용을 입력해 주세요."
            className={inputClass}
          />
          {counter}
        </>
      )

    case 'LONG_TEXT':
      return (
        <>
          <textarea
            value={text}
            maxLength={maxLength}
            rows={maxLength && maxLength >= TALL_TEXTAREA_LENGTH ? 6 : 3}
            onChange={(event) => onChange(event.target.value)}
            placeholder="내용을 입력해 주세요."
            className={cn(DUSK_TEXTAREA, error && ERROR_BORDER)}
          />
          {counter}
        </>
      )

    case 'LINK':
      return (
        <input
          type="url"
          value={text}
          maxLength={1000}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://"
          className={inputClass}
        />
      )

    case 'DATE':
    case 'TIME':
      return (
        <input
          type={question.type === 'DATE' ? 'date' : 'time'}
          value={text}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, '[color-scheme:dark]')}
        />
      )

    case 'DROPDOWN':
      return (
        <select
          value={text}
          onChange={(event) => onChange(event.target.value)}
          className={cn(DUSK_SELECT, error && ERROR_BORDER)}
        >
          <option value="" className={DUSK_OPTION}>
            선택해 주세요.
          </option>
          {(question.options ?? []).map((option) => (
            <option key={option} value={option} className={DUSK_OPTION}>
              {option}
            </option>
          ))}
        </select>
      )

    case 'SINGLE_CHOICE':
    case 'MULTI_CHOICE': {
      const multiple = question.type === 'MULTI_CHOICE'
      return (
        <ChoiceField
          options={question.options ?? []}
          selected={toStrings(value)}
          multiple={multiple}
          allowOther={question.allowOther}
          maxSelections={question.maxSelections}
          onChange={(selected) => onChange(multiple ? selected : (selected[0] ?? ''))}
        />
      )
    }

    case 'SINGLE_GRID':
    case 'MULTI_GRID':
      return (
        <GridField
          question={question}
          value={value}
          interviewDates={interviewDates}
          onChange={onChange}
        />
      )

    case 'SCALE':
    case 'RATING':
      return question.scale ? (
        <ScaleField
          scale={question.scale}
          value={typeof value === 'number' ? value : undefined}
          star={question.type === 'RATING'}
          onChange={onChange}
        />
      ) : null

    case 'INTERVIEW_TIME':
      return question.timeSlots ? (
        <InterviewTimeField
          dates={interviewDates}
          timeSlots={question.timeSlots}
          selected={toStrings(value)}
          onChange={onChange}
        />
      ) : null

    case 'FILE':
      return (
        <FileField
          label={question.label}
          files={isFileAnswer(value) ? value : []}
          maxFiles={question.maxFiles ?? 1}
          upload={upload}
          onChange={onChange}
        />
      )

    default:
      return null
  }
}

/** 지원서 질문 하나를 유형에 맞는 입력칸으로 그린다. 지원 화면과 관리자 미리보기가 함께 쓴다. */
export function RecruitQuestionField(props: Props) {
  const { question, error } = props
  if (question.type === 'AGREEMENT') return <AgreementField {...props} />

  return (
    <DuskField
      group={!SINGLE_CONTROL_TYPES.includes(question.type)}
      label={
        question.maxSelections
          ? `${question.label} (최대 ${question.maxSelections}개)`
          : question.label
      }
      required={question.required}
      hint={question.helpText}
      error={error ? `※ ${error}` : undefined}
    >
      {renderControl(props)}
    </DuskField>
  )
}
