'use client'

import { useEffect, type RefObject } from 'react'

/**
 * `data-reveal` 이 붙은 요소를 스크롤 진입 시점에 띄운다.
 *
 * CSS 만으로는 형제 순서에 따른 스태거를 줄 수 없어 스타일을 직접 심는다.
 * transition 에 padding·background 를 함께 넣는 이유는, 인라인 transition 이
 * Tailwind 의 hover transition 을 덮어써서 행 호버가 뚝 끊기기 때문이다.
 *
 * 폴백이 핵심이다 — IntersectionObserver 가 어떤 이유로든 콜백을 놓치면
 * 페이지 전체가 영구히 투명해진다. 4초 뒤 무조건 전부 표시한다.
 */
const FALLBACK_MS = 4000

const DURATION_S = 0.45
const STAGGER_S = 0.04

/**
 * 빠르게 스크롤해도 빈 화면이 보이지 않게 한 화면 앞에서부터 띄운다.
 * 위쪽 여백은 한 번에 지나친 요소도 진입한 것으로 치기 위한 값이다.
 */
const REVEAL_MARGIN = '100000px 0px 100% 0px'

export function useReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const items = Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (items.length === 0) return

    const show = (el: HTMLElement) => {
      el.style.opacity = '1'
      el.style.transform = 'none'
    }

    // 이미 보이는 요소는 숨기지 않는다. 숨겼다가 다시 띄우면 깜빡인다.
    const isBelowViewport = items.map((el) => el.getBoundingClientRect().top >= window.innerHeight)

    items.forEach((el, index) => {
      const delay = (index % 5) * STAGGER_S
      if (isBelowViewport[index]) {
        el.style.opacity = '0'
        el.style.transform = 'translateY(20px)'
      }
      el.style.transition =
        `opacity ${DURATION_S}s cubic-bezier(.22,.61,.36,1) ${delay}s,` +
        ` transform ${DURATION_S}s cubic-bezier(.22,.61,.36,1) ${delay}s,` +
        ' padding .4s ease, background .4s ease'
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          show(entry.target as HTMLElement)
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: REVEAL_MARGIN }
    )
    items.forEach((el) => observer.observe(el))

    const fallback = window.setTimeout(() => items.forEach(show), FALLBACK_MS)

    return () => {
      observer.disconnect()
      window.clearTimeout(fallback)
    }
  }, [containerRef])
}
