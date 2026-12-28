import type { CSSProperties, ReactNode } from 'react'

interface BottomBarBlendProps {
  /** 배경이 화면 아래 끝에서 갖는 색. */
  color: `#${string}`
  /** `viewport-backdrop` 으로 깐 고정 배경. */
  children: ReactNode
}

/**
 * 고정 배경의 아래 끝을 iOS Safari 하단 바 뒤까지 잇는다. iOS 밖에서는 배경만 그린다.
 *
 * Safari 26 은 고정 레이어를 바 위에서 자르고, 바 뒤는 상황에 따라 둘 중 하나로 채운다.
 * - 화면 아래 끝에 닿은 고정 요소의 `background-color` (`ios-bar-edge`).
 *   그라디언트와 의사 요소는 읽지 않아 단색을 가진 실제 요소여야 한다.
 * - 스크롤 중에는 바 뒤로 지나가는 문서 자체 (`ios-bar-ground`).
 *
 * 둘 다 같은 색으로 두고 배경도 그 색으로 모아(`ios-bar-fade`) 어느 쪽이든 이어지게 한다.
 * 문서 전체를 덮어야 하므로 부모는 `relative` 여야 한다.
 */
export default function BottomBarBlend({ color, children }: BottomBarBlendProps) {
  const style = { '--bar-color': color } as CSSProperties
  return (
    <>
      <div aria-hidden className="ios-bar-ground z-0" style={style} />
      {children}
      <div aria-hidden className="ios-bar-fade z-0" style={style} />
      <div aria-hidden className="ios-bar-edge z-0" style={style} />
    </>
  )
}
