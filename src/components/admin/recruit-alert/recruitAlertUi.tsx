import type { ReactNode } from 'react'

export function AlertPanel({
  title,
  note,
  action,
  children
}: {
  title: string
  note?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="mt-5 rounded-[20px] border border-admin-line-soft bg-admin-card p-[clamp(18px,2.4vw,28px)] shadow-admin">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-admin-ink">{title}</h2>
          {note ? <p className="mt-1 text-[13px] text-admin-ink-dim">{note}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** 되돌릴 수 없는 동작은 정해진 말을 직접 입력해야 버튼이 켜진다. */
export function ConfirmPhraseInput({
  phrase,
  value,
  onChange,
  disabled
}: {
  phrase: string
  value: string
  onChange: (next: string) => void
  disabled?: boolean
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      aria-label={`확인을 위해 ${phrase} 입력`}
      placeholder={`확인: ${phrase}`}
      className={`${ALERT_INPUT} max-w-[180px]`}
    />
  )
}

export const ALERT_INPUT =
  'w-full rounded-[12px] border border-admin-line bg-admin-card px-3.5 py-2.5 text-[15px] text-admin-ink outline-none transition-colors placeholder:text-admin-ink-dim focus:border-admin-accent disabled:opacity-50 mobile:text-base'

export const ALERT_DANGER_BUTTON =
  'whitespace-nowrap rounded-full border border-admin-line px-[18px] py-2 text-[13px] text-signal-err transition-colors duration-200 hover:border-signal-err disabled:cursor-not-allowed disabled:opacity-40'
