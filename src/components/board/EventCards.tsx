'use client'

import Link from 'next/link'
import { CalendarDays, ImageOff } from 'lucide-react'
import { useState } from 'react'
import type { EventBoardSummary, EventBoardStatus } from '@/types/board'
import { cn } from '@/utils/cn'

const states: Record<EventBoardStatus, { name: string; color: string }> = {
  UPCOMING: { name: '예정', color: 'bg-blue/20 text-tag-info' },
  IN_PROGRESS: { name: '진행 중', color: 'bg-green/20 text-signal-ok' },
  ENDED: { name: '종료', color: 'bg-white/10 text-gray-800' }
}

const teams = {
  HR: 'bg-red/15 text-[#ff9c91]',
  TECH: 'bg-blue/15 text-tag-info',
  BD: 'bg-green/15 text-signal-ok',
  PR_DESIGN: 'bg-yellow/15 text-tag-event',
  HQ: 'bg-white/10 text-gray-800'
}

function Cover({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="grid aspect-[6/5] place-items-center overflow-hidden bg-gray-100 text-gray-600">
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.04]"
        />
      ) : failed ? (
        <ImageOff size={36} aria-hidden />
      ) : (
        <CalendarDays size={36} aria-hidden />
      )}
    </div>
  )
}

export default function EventCards({
  items,
  searching
}: {
  items: EventBoardSummary[]
  searching: boolean
}) {
  if (!items.length)
    return (
      <div
        className="flex flex-col items-center gap-4 border-y border-gray-200 py-20 text-gray-700"
        role="status"
      >
        <CalendarDays size={32} aria-hidden />
        {searching ? '검색 결과가 없습니다.' : '등록된 행사가 없습니다.'}
      </div>
    )
  return (
    <ul className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 min-[760px]:grid-cols-3 min-[1024px]:grid-cols-4 max-[760px]:gap-3">
      {items.map(
        ({
          id,
          title,
          thumbnailUrl,
          status,
          eventStartDate,
          eventEndDate,
          organizingTeam,
          authorName
        }) => {
          const state = states[status]
          return (
            <li key={id} className="min-w-0">
              <Link
                href={'/board/events/detail/?id=' + id}
                className="group flex h-full flex-col overflow-hidden rounded-[16px] bg-gray-50 ring-inset transition-shadow hover:ring-1 hover:ring-gray-300 focus-visible:outline-2 focus-visible:outline-blue"
              >
                <Cover key={thumbnailUrl} src={thumbnailUrl} />
                <div className="flex flex-1 flex-col gap-2 p-4 max-[560px]:p-3">
                  <div className="flex flex-wrap items-start gap-x-2 gap-y-1.5">
                    <h2 className="line-clamp-2 min-w-0 flex-[1_1_105px] break-words text-[17px] font-semibold leading-snug tracking-[-.025em] text-white">
                      {title}
                    </h2>
                    <span
                      className={cn('rounded-full px-2 py-1 text-xs font-medium', state?.color)}
                    >
                      {state?.name ?? status}
                    </span>
                  </div>
                  <p className="text-[13px] leading-5 tabular-nums text-gray-800">
                    <time dateTime={eventStartDate}>{eventStartDate.replaceAll('-', '.')}</time>
                    {eventStartDate !== eventEndDate && (
                      <>
                        {' '}
                        – <time dateTime={eventEndDate}>{eventEndDate.replaceAll('-', '.')}</time>
                      </>
                    )}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-gray-700">
                    {organizingTeam && (
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2.5 py-1 font-medium',
                          teams[organizingTeam]
                        )}
                      >
                        {organizingTeam === 'PR_DESIGN' ? 'PR · Design' : organizingTeam}
                      </span>
                    )}
                    <span className="truncate">{authorName}</span>
                  </div>
                </div>
              </Link>
            </li>
          )
        }
      )}
    </ul>
  )
}
