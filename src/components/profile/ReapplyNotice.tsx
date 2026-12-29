import Link from 'next/link'

import type { CurrentSemester } from '@/types/semester'

/** 지난 학기 부원에게 새 학기에는 다시 지원해야 한다고 알린다. */
export default function ReapplyNotice({ semester }: { semester: CurrentSemester }) {
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-[18px] border border-dusk-line bg-[rgba(208,129,85,0.12)] p-6">
      <div className="min-w-0 flex-[1_1_260px]">
        <h2 className="break-keep text-[17px] font-semibold">
          {semester.label}학기에도 활동하려면 다시 지원해 주세요
        </h2>
        <p className="mt-1.5 break-keep text-sm text-dusk-ink-400">
          지난 학기 활동은 끝났습니다. 활동 기록은 내 정보에 그대로 남아 있습니다.
        </p>
      </div>
      <Link
        href="/recruit/member/"
        className="shrink-0 whitespace-nowrap rounded-full bg-ember px-5 py-3 text-sm font-medium text-ember-ink transition-colors hover:bg-dusk-ink-100 hover:text-dusk-base"
      >
        부원 지원하기
      </Link>
    </section>
  )
}
