import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { RecruitStatus } from '@/hooks/useRecruitStatus'
import { cn } from '@/utils/cn'

interface RecruitTypeRowProps {
  title: 'Core' | 'Member'
  subtitle: string
  href: string
  status: RecruitStatus
}

const accents = {
  Core: { index: '01', fill: 'bg-ember', text: 'text-ember' },
  Member: { index: '02', fill: 'bg-signal-ok', text: 'text-signal-ok' }
}

const onFill =
  'group-hover:text-black group-focus-visible:text-black motion-safe:transition-colors motion-safe:duration-300'

export function RecruitTypeRow({ title, subtitle, href, status }: RecruitTypeRowProps) {
  const { available, open, loading, label, dates } = status
  const accent = accents[title]
  const row =
    'relative isolate flex flex-col gap-6 overflow-hidden px-3 py-8 min-[600px]:flex-row min-[600px]:items-end min-[600px]:justify-between pc:px-8 pc:py-10'
  const content = (
    <>
      {available && (
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 -z-10 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-safe:transition-transform motion-safe:duration-[550ms] motion-safe:ease-[cubic-bezier(.22,.61,.36,1)]',
            accent.fill
          )}
        />
      )}
      <div>
        <span aria-hidden className={cn('block text-[13px] text-gray-600', onFill)}>
          {accent.index}
        </span>
        <h2
          className={cn(
            'mt-2 font-google-sans-flex text-[clamp(44px,6vw,76px)] font-bold leading-none tracking-[-0.05em]',
            !available && 'text-gray-600',
            onFill
          )}
        >
          {title}
        </h2>
        <p className={cn('mt-3 text-[15px] text-gray-700', onFill)}>{subtitle}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 min-[600px]:flex-col min-[600px]:items-end">
        <div className="space-y-2 min-[600px]:text-right" aria-live="polite" aria-busy={loading}>
          <div
            className={cn(
              'flex items-center gap-2 text-sm font-medium min-[600px]:justify-end',
              open ? accent.text : 'text-gray-700',
              onFill
            )}
          >
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {label}
          </div>
          {dates && <p className={cn('text-[15px] tabular-nums text-gray-700', onFill)}>{dates}</p>}
        </div>
        {available && (
          <span className={cn('inline-flex items-center gap-2 text-[15px] font-semibold', onFill)}>
            지원하기
            <ArrowRight
              size={17}
              aria-hidden
              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
            />
          </span>
        )}
      </div>
    </>
  )
  return available ? (
    <Link
      href={href}
      className={cn(
        row,
        'group focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue'
      )}
    >
      {content}
    </Link>
  ) : (
    <section className={row}>{content}</section>
  )
}
