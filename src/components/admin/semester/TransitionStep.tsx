import type { ReactNode } from 'react'

/** 학기 전환 화면의 번호 붙은 단계 하나. */
export default function TransitionStep({
  no,
  title,
  note,
  children
}: {
  no: number
  title: string
  note: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border border-admin-line-soft bg-admin-card p-[22px] shadow-admin">
      <div>
        <h2 className="text-[17px] font-semibold">
          <span className="mr-2 text-admin-accent">{no}</span>
          {title}
        </h2>
        <p className="mt-1 break-keep text-[13px] leading-[1.6] text-admin-ink-soft">{note}</p>
      </div>
      {children}
    </section>
  )
}

/** 단계 안의 「항목 · 값」 목록. */
export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-[200px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[14px] mobile:grid-cols-1">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-admin-ink-dim">{label}</dt>
          <dd className="break-keep">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
