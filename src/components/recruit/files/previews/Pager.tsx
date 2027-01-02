import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/utils/cn'

const BUTTON_CLASS =
  'flex size-9 pointer-coarse:size-11 items-center justify-center rounded-full text-ember disabled:opacity-30'

/** 「1 / 12」와 앞뒤 버튼. 한 쪽짜리면 그리지 않는다. 어디에 붙일지는 `className` 으로 정한다. */
export function Pager({
  count,
  current,
  unit,
  onGo,
  className
}: {
  count: number
  /** 0부터 센다. */
  current: number
  /** 「쪽」, 「장」. */
  unit: string
  onGo: (index: number) => void
  className?: string
}) {
  if (count <= 1) return null

  return (
    <div className={cn('pointer-events-none flex justify-center', className)}>
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-dusk-line bg-dusk-base/90 px-2 text-[14px] text-dusk-ink-100">
        <button
          type="button"
          aria-label={`이전 ${unit}`}
          disabled={current === 0}
          onClick={() => onGo(current - 1)}
          className={BUTTON_CLASS}
        >
          <ChevronLeft size={18} aria-hidden />
        </button>
        <span aria-live="polite" className="min-w-14 text-center tabular-nums">
          {current + 1} / {count}
        </span>
        <button
          type="button"
          aria-label={`다음 ${unit}`}
          disabled={current === count - 1}
          onClick={() => onGo(current + 1)}
          className={BUTTON_CLASS}
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}
