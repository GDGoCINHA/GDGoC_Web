import type { ReactNode } from 'react'

import {
  DuskField,
  DUSK_GHOST_BUTTON,
  DUSK_INPUT,
  DUSK_PRIMARY_BUTTON,
  DUSK_TEXTAREA
} from '@/components/ui/dusk/DuskForm'

/** 저장할 때 앞뒤 공백과 빈 줄을 지운다. */
export const trimLines = (lines: string[]): string[] =>
  lines.map((line) => line.trim()).filter(Boolean)

/** 비운 칸은 「없음」으로 저장한다. */
export const trimToNull = (text: string | null): string | null => text?.trim() || null

export function EditorSection({
  title,
  description,
  children
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-[18px] rounded-[14px] border border-[rgba(240,234,228,0.12)] p-5">
      <div>
        <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{title}</h2>
        {description ? (
          <p className="mt-1.5 text-[13px] leading-[1.7] text-dusk-ink-700">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

export function TextField({
  label,
  hint,
  value,
  maxLength,
  required,
  onChange
}: {
  label: string
  hint?: string
  value: string
  maxLength: number
  required?: boolean
  onChange: (value: string) => void
}) {
  return (
    <DuskField label={label} hint={hint} required={required}>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className={DUSK_INPUT}
      />
    </DuskField>
  )
}

/** 여러 문구를 한 줄에 하나씩 적는 칸. */
export function LinesField({
  label,
  hint = '한 줄에 하나씩 적습니다. 모두 비우면 보이지 않습니다.',
  value,
  required,
  onChange
}: {
  label: string
  hint?: string
  value: string[]
  required?: boolean
  onChange: (value: string[]) => void
}) {
  return (
    <DuskField label={label} hint={hint} required={required}>
      <textarea
        rows={Math.max(2, value.length + 1)}
        value={value.join('\n')}
        onChange={(event) => onChange(event.target.value ? event.target.value.split('\n') : [])}
        className={DUSK_TEXTAREA}
      />
    </DuskField>
  )
}

/** 편집 화면 아래에 붙어 다니는 저장 줄. 질문이 많아도 저장하러 끝까지 내려가지 않는다. */
export function SaveBar({
  dirty,
  saving,
  message,
  error,
  onSave,
  onReset,
  children
}: {
  dirty: boolean
  saving: boolean
  message: string | null
  error: string | null
  onSave: () => void
  onReset: () => void
  children?: ReactNode
}) {
  return (
    <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2.5 rounded-[14px] border border-[rgba(240,234,228,0.16)] bg-dusk-field px-4 py-3">
      <p
        role="status"
        className="min-w-0 flex-1 basis-[200px] break-keep text-[13px] leading-[1.6]"
      >
        {error ? (
          <span className="text-signal-err">{error}</span>
        ) : message ? (
          <span className="text-signal-ok">{message}</span>
        ) : (
          <span className="text-dusk-ink-700">
            {dirty ? '저장하지 않은 변경이 있습니다.' : '변경한 내용이 없습니다.'}
          </span>
        )}
      </p>
      {children}
      {dirty || error ? (
        <button type="button" onClick={onReset} disabled={saving} className={DUSK_GHOST_BUTTON}>
          저장본 불러오기
        </button>
      ) : null}
      <button
        type="button"
        aria-busy={saving}
        onClick={onSave}
        disabled={!dirty || saving}
        className={DUSK_PRIMARY_BUTTON}
      >
        {saving ? '저장 중...' : '저장'}
      </button>
    </div>
  )
}
