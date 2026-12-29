import type { WrittenSemester } from '@/types/board'

/** 글을 쓴 학기. 지난 학기면 흐리게 바꾸고 '지난 학기'를 붙인다. */
export function WrittenSemesterTag({ semester }: { semester: WrittenSemester }) {
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs ${
        semester.past
          ? 'bg-[rgba(240,234,228,0.07)] text-dusk-ink-700'
          : 'bg-[rgba(208,129,85,0.18)] text-ember'
      }`}
    >
      {semester.label}
      {semester.past ? ' · 지난 학기' : ''}
    </span>
  )
}

/** 지난 글의 일정이나 안내를 지금 것으로 오해하지 않게 본문 위에 알린다. */
export function PastSemesterNotice({ semester }: { semester: WrittenSemester }) {
  if (!semester.past) return null
  return (
    <p className="break-keep rounded-[14px] border border-dusk-line px-[18px] py-3 text-sm text-dusk-ink-400">
      {semester.label}학기에 쓴 글입니다. 지금 학기와 내용이 다를 수 있습니다.
    </p>
  )
}
