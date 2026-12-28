/**
 * 루트(html) 배경색을 이 페이지의 바탕에 맞춘다.
 *
 * 문서 끝을 지난 자리(iOS Safari 하단 바 뒤, 튕김 스크롤)에는 루트 배경이 보인다.
 * dusk·admin 화면은 globals.css 가 알아서 맞추므로, 자기만의 바탕색을 쓰는 페이지에서만 쓴다.
 */
export default function RootBackground({ color }: { color: `#${string}` }) {
  return <style>{`:root{background-color:${color}}`}</style>
}
