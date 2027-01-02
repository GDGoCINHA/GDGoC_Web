'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { findCurrentPage, scrollToPage } from '@/components/recruit/files/previews/currentPage'

/** 화면 밖 이만큼까지 미리 그려 넘길 때 빈 쪽이 보이지 않게 한다. */
const PRERENDER_MARGIN = '800px 0px'

/** 미리 그릴 여백(`rootMargin`)은 스크롤하는 상자를 기준으로 잡아야 먹는다. 비워 두면 상자 밖이 잘려 미리 그리지 못한다. */
const findScroller = (node: HTMLElement | null): HTMLElement | null => {
  let parent = node?.parentElement ?? null
  while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY)) {
    parent = parent.parentElement
  }
  return parent
}

/** 쪽을 세로로 늘어놓고 지금 몇 쪽인지 보인다. */
export function PagedView({
  count,
  unit,
  renderPage
}: {
  count: number
  /** 「쪽」, 「장」. */
  unit: string
  renderPage: (index: number, visible: boolean) => ReactNode
}) {
  const pagesRef = useRef<(HTMLDivElement | null)[]>([])
  const [visible, setVisible] = useState<ReadonlySet<number>>(new Set())
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const pages = pagesRef.current.slice(0, count)
    const indexOf = (entry: IntersectionObserverEntry) =>
      pages.indexOf(entry.target as HTMLDivElement)

    const root = findScroller(pages[0])
    const visibility = new IntersectionObserver(
      (entries) =>
        setVisible((previous) => {
          const next = new Set(previous)
          entries.forEach((entry) =>
            entry.isIntersecting ? next.add(indexOf(entry)) : next.delete(indexOf(entry))
          )
          return next
        }),
      { root, rootMargin: PRERENDER_MARGIN }
    )
    pages.forEach((page) => page && visibility.observe(page))

    const updateCurrent = () => root && setCurrent(findCurrentPage(pages, root))
    root?.addEventListener('scroll', updateCurrent, { passive: true })
    return () => {
      visibility.disconnect()
      root?.removeEventListener('scroll', updateCurrent)
    }
  }, [count])

  const goTo = (index: number) => {
    const pages = pagesRef.current.slice(0, count)
    const scroller = findScroller(pages[0])
    if (scroller) scrollToPage(pages, index, scroller)
  }

  const buttonClass =
    'flex size-9 pointer-coarse:size-11 items-center justify-center rounded-full text-ember disabled:opacity-30'

  return (
    <div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            ref={(node) => {
              pagesRef.current[index] = node
            }}
          >
            {renderPage(index, visible.has(index))}
          </div>
        ))}
      </div>
      {count > 1 ? (
        <div className="pointer-events-none sticky bottom-0 mt-3 flex justify-center">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-dusk-line bg-dusk-base/90 px-2 text-[14px] text-dusk-ink-100">
            <button
              type="button"
              aria-label={`이전 ${unit}`}
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
              className={buttonClass}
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
              onClick={() => goTo(current + 1)}
              className={buttonClass}
            >
              <ChevronRight size={18} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
