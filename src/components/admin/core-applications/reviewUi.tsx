import type { ReactNode } from 'react'

import { ADMIN_CAPTION } from '@/components/admin/dashboard/adminStyles'
import type { RecruitCoreResultStatus } from '@/types/recruitCoreReview'

/** 표에 enum 을 그대로 보여 주면 읽는 사람이 매번 번역해야 한다. */
export const STATUS_LABEL: Record<RecruitCoreResultStatus, string> = {
  SUBMITTED: '제출',
  IN_REVIEW: '검토 중',
  INTERVIEW: '면접 진행',
  ACCEPTED: '합격',
  REJECTED: '불합격'
}

export const STATUS_TONE: Record<RecruitCoreResultStatus, string> = {
  SUBMITTED: 'text-admin-ink-muted',
  IN_REVIEW: 'text-admin-ink-muted',
  INTERVIEW: 'text-admin-accent',
  ACCEPTED: 'text-signal-ok',
  REJECTED: 'text-signal-err'
}

export const REVIEW_CARD = 'rounded-2xl border border-admin-line-soft bg-admin-base p-4'

export const REVIEW_INPUT =
  'w-full rounded-xl border border-admin-line bg-admin-card px-4 py-3 text-[14px] mobile:text-base text-admin-ink outline-none transition-colors duration-200 focus:border-admin-accent'

export const REVIEW_REJECT_BUTTON =
  'whitespace-nowrap rounded-full border border-signal-err px-5 py-2.5 text-[14px] text-signal-err transition-colors duration-200 hover:bg-signal-err/10 disabled:cursor-not-allowed disabled:opacity-50'

export const formatDateTime = (value?: string | null) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function ReviewCard({
  title,
  hint,
  children
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <section aria-label={title} className={REVIEW_CARD}>
      <h4 className={ADMIN_CAPTION}>{title}</h4>
      {hint ? (
        <p className="mt-1.5 break-keep text-[13px] leading-[1.6] text-admin-ink-dim">{hint}</p>
      ) : null}
      <div className="mt-3">{children}</div>
    </section>
  )
}

export function InfoList({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="space-y-1.5 text-[14px]">
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-2">
          <dt className="w-20 shrink-0 text-admin-ink-dim">{label}</dt>
          <dd className="min-w-0 whitespace-pre-wrap break-words text-admin-ink">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] text-admin-ink-dim">
      {label}
      {children}
    </label>
  )
}
