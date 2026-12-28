/** 개발 서버 표시가 상단의 메뉴와 버튼을 가리지 않도록 한다. */
export default function DevHeader() {
  return (
    <div className="pointer-events-none fixed bottom-2 right-2 z-50 rounded-full border border-yellow/40 bg-black/95 px-2.5 py-1 text-[11px] font-semibold text-yellow">
      개발 서버
    </div>
  )
}
