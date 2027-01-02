'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import { findCurrentPage, scrollToPage } from '@/components/recruit/files/previews/currentPage'
import { Pager } from '@/components/recruit/files/previews/Pager'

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
      <Pager
        count={count}
        current={current}
        unit={unit}
        onGo={goTo}
        className="sticky bottom-0 mt-3"
      />
    </div>
  )
}
