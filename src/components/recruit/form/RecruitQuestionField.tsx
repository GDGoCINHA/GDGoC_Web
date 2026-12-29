import {
  DuskField,
  DUSK_CHECKBOX,
  DUSK_CHIP,
  DUSK_CHIP_ACTIVE,
  DUSK_INPUT,
  DUSK_OPTION,
  DUSK_SELECT,
  DUSK_TEXTAREA
} from '@/components/ui/dusk/DuskForm'
import type { RecruitAnswerValue, RecruitQuestion } from '@/types/recruitForm'
import { cn } from '@/utils/cn'

/** 이보다 긴 답을 받는 칸은 처음부터 크게 보여준다. */
const TALL_TEXTAREA_LENGTH = 300

const ERROR_BORDER = 'border-[rgba(196,88,74,0.6)]'

type Props = {
  question: RecruitQuestion
  value?: RecruitAnswerValue
  error?: string
  onChange: (value: RecruitAnswerValue) => void
}

function ChoiceChips({ question, value, onChange }: Omit<Props, 'error'>) {
  const multiple = question.type === 'MULTI_CHOICE'
  const selected = Array.isArray(value) ? value : value ? [String(value)] : []

  const toggle = (option: string) => {
    if (!multiple) {
      onChange(option)
      return
    }
    if (selected.includes(option)) {
      onChange(selected.filter((item) => item !== option))
      return
    }
    // 넘치면 담지 않고 알린다. 조용히 무시하면 왜 안 되는지 알 수 없다.
    if (question.maxSelections && selected.length >= question.maxSelections) {
      alert(`최대 ${question.maxSelections}개까지 선택할 수 있습니다.`)
      return
    }
    onChange([...selected, option])
  }

  return (
    <div className="flex flex-wrap gap-2">
      {(question.options ?? []).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={selected.includes(option)}
          onClick={() => toggle(option)}
          className={cn(
            selected.includes(option) ? DUSK_CHIP_ACTIVE : DUSK_CHIP,
            'whitespace-normal break-keep text-left'
          )}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

/** 지원서 질문 하나를 유형에 맞는 입력칸으로 그린다. 지원 화면과 관리자 미리보기가 함께 쓴다. */
export function RecruitQuestionField({ question, value, error, onChange }: Props) {
  const text = typeof value === 'string' ? value : ''
  const maxLength = question.maxLength ?? undefined
  const errorText = error ? `※ ${error}` : undefined

  const counter = (
    <span className="self-end text-[13px] text-dusk-ink-800">
      {text.length} / {maxLength}
    </span>
  )

  switch (question.type) {
    case 'SINGLE_CHOICE':
    case 'MULTI_CHOICE':
      return (
        <DuskField
          group
          label={
            question.maxSelections
              ? `${question.label} (최대 ${question.maxSelections}개)`
              : question.label
          }
          required={question.required}
          hint={question.helpText}
          error={errorText}
        >
          <ChoiceChips question={question} value={value} onChange={onChange} />
        </DuskField>
      )

    case 'AGREEMENT':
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
          {errorText ? (
            <span className="text-[13px] text-signal-err">{errorText}</span>
          ) : question.helpText ? (
            <span className="text-[13px] text-dusk-ink-800">{question.helpText}</span>
          ) : null}
        </div>
      )

    case 'DROPDOWN':
      return (
        <DuskField
          label={question.label}
          required={question.required}
          hint={question.helpText}
          error={errorText}
        >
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
        </DuskField>
      )

    case 'DATE':
      return (
        <DuskField
          label={question.label}
          required={question.required}
          hint={question.helpText}
          error={errorText}
        >
          <input
            type="date"
            value={text}
            onChange={(event) => onChange(event.target.value)}
            className={cn(DUSK_INPUT, '[color-scheme:dark]', error && ERROR_BORDER)}
          />
        </DuskField>
      )

    case 'SHORT_TEXT':
      return (
        <DuskField
          label={question.label}
          required={question.required}
          hint={question.helpText}
          error={errorText}
        >
          <input
            type="text"
            value={text}
            maxLength={maxLength}
            onChange={(event) => onChange(event.target.value)}
            placeholder="내용을 입력해 주세요."
            className={cn(DUSK_INPUT, error && ERROR_BORDER)}
          />
          {counter}
        </DuskField>
      )

    case 'LONG_TEXT':
      return (
        <DuskField
          label={question.label}
          required={question.required}
          hint={question.helpText}
          error={errorText}
        >
          <textarea
            value={text}
            maxLength={maxLength}
            rows={maxLength && maxLength >= TALL_TEXTAREA_LENGTH ? 6 : 3}
            onChange={(event) => onChange(event.target.value)}
            placeholder="내용을 입력해 주세요."
            className={cn(DUSK_TEXTAREA, error && ERROR_BORDER)}
          />
          {counter}
        </DuskField>
      )
  }
}
