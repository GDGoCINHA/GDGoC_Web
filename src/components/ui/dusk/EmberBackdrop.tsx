import type { ReactNode, Ref } from 'react'

import BottomBarBlend from '@/components/ui/dusk/BottomBarBlend'

/** 노을이 화면 아래 끝에서 갖는 색을 평균한 값. */
const EMBER_EDGE = '#704634'

interface EmberBackdropProps {
  glowRef?: Ref<HTMLDivElement>
  /** 노을 위에 더 얹을 고정 레이어(노이즈 등). */
  children?: ReactNode
}

/**
 * 온보딩과 상태 화면(로딩·401·403·404·500)이 함께 쓰는 노을 바탕.
 *
 * 고정된 두 겹이다 — 아래로 갈수록 붉어지는 그라디언트와, 그 위에 얹는 따뜻한 발광.
 * 세로 치수를 vh 로 적는 이유와 `--backdrop-lift` 는 globals.css 의 `viewport-backdrop` 참고.
 *
 * CloudFront 에러 페이지(`scripts/error-pages/style.css`)도 같은 값을 쓴다. 바꾸면 함께 맞춘다.
 */
export default function EmberBackdrop({ glowRef, children }: EmberBackdropProps) {
  return (
    <BottomBarBlend color={EMBER_EDGE}>
      <div
        aria-hidden
        className="viewport-backdrop z-0"
        style={{
          background:
            'linear-gradient(178deg, #1B1622 0, #221B28 42vh, #302227 74vh, #422A24 100vh)'
        }}
      />
      <div
        ref={glowRef}
        aria-hidden
        className="viewport-backdrop z-0"
        style={{
          background:
            'radial-gradient(120% 70vh at 62% calc(104vh - var(--backdrop-lift)), rgba(214,124,74,0.42) 0%, rgba(214,124,74,0.10) 42%, rgba(214,124,74,0) 68%), radial-gradient(80% 46vh at 14% calc(96vh - var(--backdrop-lift)), rgba(126,90,120,0.30) 0%, rgba(126,90,120,0) 62%)'
        }}
      />
      {children}
    </BottomBarBlend>
  )
}
