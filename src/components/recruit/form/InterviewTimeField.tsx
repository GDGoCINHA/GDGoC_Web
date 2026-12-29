import type { RecruitTimeSlots } from '@/types/recruitForm'
import { cn } from '@/utils/cn'
import { formatInterviewDate, listSlotTimes } from '@/utils/recruitForm'

/** 면접 기간의 날짜마다 가능한 시간 칸을 모두 고른다. 칸에는 시작 시각을 적는다. */
export function InterviewTimeField({
  dates,
  timeSlots,
  selected,
  onChange
}: {
  dates: string[]
  timeSlots: RecruitTimeSlots
  selected: string[]
  onChange: (selected: string[]) => void
}) {
  if (dates.length === 0) {
    return (
      <p className="rounded-xl border border-[rgba(240,234,228,0.12)] px-4 py-3.5 text-sm text-dusk-ink-700">
        면접 기간이 아직 정해지지 않아 고르지 않아도 됩니다.
      </p>
    )
  }

  const times = listSlotTimes(timeSlots)
  const chosen = new Set(selected)

  return (
    <div className="flex flex-col gap-3">
      <p aria-live="polite" className="text-[13px] text-dusk-ink-700">
        한 칸은 {timeSlots.minutes}분입니다. 지금 {selected.length}칸을 골랐습니다.
      </p>
      {dates.map((date) => {
        const slots = times.map((time) => `${date}T${time}`)
        const allChosen = slots.every((slot) => chosen.has(slot))
        const others = selected.filter((slot) => !slots.includes(slot))
        const label = formatInterviewDate(date)

        return (
          <section
            key={date}
            aria-label={label}
            className="rounded-[14px] border border-[rgba(240,234,228,0.12)] p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[15px] font-medium text-dusk-ink-200">{label}</h3>
              <button
                type="button"
                onClick={() => onChange(allChosen ? others : [...others, ...slots])}
                className="py-1 text-[13px] text-ember underline underline-offset-2"
              >
                {allChosen ? '모두 해제' : '모두 선택'}
              </button>
            </div>
            <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] gap-1.5">
              {slots.map((slot, index) => {
                const active = chosen.has(slot)
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange(
                        active ? selected.filter((item) => item !== slot) : [...selected, slot]
                      )
                    }
                    className={cn(
                      'rounded-lg border py-2.5 text-center text-sm tabular-nums transition-colors',
                      active
                        ? 'border-ember bg-[rgba(208,129,85,0.14)] text-ember'
                        : 'border-[rgba(240,234,228,0.14)] text-dusk-ink-400 hover:border-[rgba(240,234,228,0.4)]'
                    )}
                  >
                    {times[index]}
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
