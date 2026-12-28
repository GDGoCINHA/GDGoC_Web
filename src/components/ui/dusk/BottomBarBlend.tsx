import type { CSSProperties } from 'react'

/**
 * 고정 배경의 아래 끝을 iOS Safari 하단 바 뒤까지 잇는다. iOS 밖에서는 보이지 않는다.
 *
 * Safari 26 은 화면 아래 끝에 닿은 고정 요소의 `background-color` 로 바 뒤를 칠한다.
 * 그라디언트(`background-image`)는 읽지 못하므로, 배경을 단색으로 모으는 층과
 * 그 단색을 가진 띠를 함께 깐다. 의사 요소는 읽지 않아 실제 요소여야 한다.
 *
 * 다른 고정 배경보다 뒤에 두어야 한다. 위에 배경이 덮이면 Safari 가 그쪽을 읽는다.
 */
export default function BottomBarBlend({ color }: { color: `#${string}` }) {
  const style = { '--bar-color': color } as CSSProperties
  return (
    <>
      <div aria-hidden className="ios-bar-fade z-0" style={style} />
      <div aria-hidden className="ios-bar-edge z-0" style={style} />
    </>
  )
}
