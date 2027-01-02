/** 쪽 경계에 딱 맞춰 섰을 때 소수점 오차로 앞 쪽이 잡히지 않게 한다. */
const ROUNDING_TOLERANCE = 2

/** 첫 쪽의 머리를 0으로 놓고 잰 자리. */
const measure = (pages: Element[], scroller: Element) => {
  // 페이지 전체를 밀 때(`scrollingElement`)는 상자 자체가 함께 움직여 화면을 기준으로 잡는다.
  const isWholePage = scroller === document.scrollingElement
  const viewTop = isWholePage ? 0 : scroller.getBoundingClientRect().top
  const first = pages[0].getBoundingClientRect().top
  const length = pages[pages.length - 1].getBoundingClientRect().bottom - first
  const scrolled = viewTop - first
  return {
    first,
    length,
    /** 첫 쪽이 꼭대기에 닿는 스크롤 자리. */
    origin: scroller.scrollTop - scrolled,
    scrolled,
    scrollable: length - scroller.clientHeight
  }
}

/**
 * 지금 보고 있는 쪽.
 *
 * 맨 위에서는 화면 꼭대기, 맨 아래에서는 화면 바닥, 그 사이는 민 만큼 내려온 줄에 걸친 쪽으로 본다.
 * 가로 슬라이드처럼 여러 쪽이 한꺼번에 보여도 첫 쪽부터 마지막 쪽까지 빠짐없이 잡힌다.
 */
export const findCurrentPage = (pages: Element[], scroller: Element): number => {
  const { first, length, scrolled, scrollable } = measure(pages, scroller)
  if (scrollable <= 0) return 0
  const progress = Math.min(1, Math.max(0, scrolled / scrollable))
  const line = progress * length + ROUNDING_TOLERANCE
  const passed = pages.filter((page) => page.getBoundingClientRect().top - first <= line).length
  return Math.max(0, passed - 1)
}

/** `findCurrentPage` 가 그 쪽을 가리키는 자리로 민다. 화면보다 긴 쪽은 첫머리를 보인다. */
export const scrollToPage = (pages: Element[], index: number, scroller: Element) => {
  const { first, length, origin, scrollable } = measure(pages, scroller)
  const { top, height } = pages[index].getBoundingClientRect()
  const start = top - first
  const isLong = height >= scroller.clientHeight
  const offset = isLong ? start : (start / (length - height)) * scrollable
  scroller.scrollTo({ top: origin + offset, behavior: 'smooth' })
}
