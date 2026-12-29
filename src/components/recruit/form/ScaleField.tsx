import { chipClass } from '@/components/recruit/form/ChoiceField'
import type { RecruitScale } from '@/types/recruitForm'
import { cn } from '@/utils/cn'

/** 선형 배율은 숫자, 별점은 별로 고른다. */
export function ScaleField({
  scale: { min, max, minLabel, maxLabel },
  value,
  star = false,
  onChange
}: {
  scale: RecruitScale
  value?: number
  star?: boolean
  onChange: (value: number) => void
}) {
  const steps = Array.from({ length: max - min + 1 }, (_, index) => min + index)

  return (
    <div className="flex flex-col gap-2">
      <div className={cn('flex flex-wrap', star ? 'gap-1' : 'gap-2')}>
        {steps.map((step) => (
          <button
            key={step}
            type="button"
            aria-label={`${step}점`}
            aria-pressed={value === step}
            onClick={() => onChange(step)}
            className={
              star
                ? cn(
                    'px-1 text-[30px] leading-none transition-colors',
                    value !== undefined && step <= value ? 'text-ember' : 'text-dusk-ink-800'
                  )
                : cn(chipClass(value === step), 'min-w-[52px] px-3 text-center')
            }
          >
            {star ? '★' : step}
          </button>
        ))}
      </div>
      {minLabel || maxLabel ? (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-dusk-ink-700">
          {minLabel ? (
            <span>
              {min}: {minLabel}
            </span>
          ) : null}
          {maxLabel ? (
            <span>
              {max}: {maxLabel}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
