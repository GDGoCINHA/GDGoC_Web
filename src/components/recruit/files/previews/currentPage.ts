/** 끝까지 밀어도 소수점 때문에 1px 안팎이 남는다. */
const EDGE_TOLERANCE = 2

/**
 * 지금 보고 있는 쪽. 화면 가운데에 걸친 쪽으로 본다.
 *
 * 쪽이 짧으면(가로 슬라이드) 첫 쪽과 마지막 쪽은 가운데에 올 수 없어, 맨 위와 맨 아래를 따로 본다.
 */
export const findCurrentPage = (pages: Element[], scroller: Element): number => {
  const { scrollTop, scrollHeight, clientHeight } = scroller
  if (scrollTop <= EDGE_TOLERANCE) return 0
  if (scrollHeight - clientHeight - scrollTop <= EDGE_TOLERANCE) return pages.length - 1

  // 페이지 전체를 밀 때(`scrollingElement`)는 상자 위치가 화면 밖이라 화면을 기준으로 잡는다.
  const isWholePage = scroller === document.scrollingElement
  const top = isWholePage ? 0 : scroller.getBoundingClientRect().top
  const center = top + clientHeight / 2
  const passed = pages.filter((page) => page.getBoundingClientRect().top <= center).length
  return Math.max(0, passed - 1)
}

/** 짧은 쪽도 가운데에 와야 위에서 정한 「지금 쪽」이 된다. 화면보다 긴 쪽은 첫머리부터 보인다. */
export const scrollToPage = (page: Element, scroller: Element) => {
  const isLong = page.getBoundingClientRect().height > scroller.clientHeight
  page.scrollIntoView({ behavior: 'smooth', block: isLong ? 'start' : 'center' })
}
