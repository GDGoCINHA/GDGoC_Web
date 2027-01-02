import { findCurrentPage, scrollToPage } from '../components/recruit/files/previews/currentPage'
import type { FromFrame, ToFrame } from './protocol'

/**
 * 문서 미리보기 틀 안에서 도는 코드.
 *
 * 문서를 그리는 라이브러리는 문서 속 글자를 HTML 로 넣기도 해서, 조작된 문서가 스크립트를 심을 수 있다.
 * 그래서 로그인 정보에 닿지 못하는 `iframe sandbox` 안에서 돌린다 (`DocumentFrame.tsx`).
 */

/** 바깥의 출처를 알 수 없어 `*` 로 보낸다. 쪽 번호 같은 것만 담고 문서 내용은 담지 않는다. */
const tell = (message: FromFrame) => window.parent.postMessage(message, '*')

/** 쪽 너비는 종이나 슬라이드 크기로 정해져 있다. 화면이 좁으면 맞춰 줄인다. */
const fitToWidth = (pages: HTMLElement[]) => {
  document.body.style.zoom = '1'
  const widest = Math.max(...pages.map((page) => page.offsetWidth))
  document.body.style.zoom = String(Math.min(1, window.innerWidth / widest))
}

/** @param render 문서를 `root` 에 그리고 쪽마다의 상자를 돌려준다 */
export function startFrame(
  render: (data: ArrayBuffer, root: HTMLElement) => Promise<HTMLElement[]>
) {
  let pages: HTMLElement[] = []
  let started = false
  const scroller = document.scrollingElement ?? document.documentElement

  window.addEventListener('message', async (event: MessageEvent<ToFrame>) => {
    if (event.source !== window.parent) return
    const message = event.data
    if (message.type === 'goTo') {
      if (pages[message.index]) scrollToPage(pages, message.index, scroller)
      return
    }
    if (started) return
    started = true
    try {
      pages = await render(message.data, document.body)
      if (pages.length === 0) throw new Error('그린 쪽이 없다')
      fitToWidth(pages)
      window.addEventListener('resize', () => fitToWidth(pages))
      tell({ type: 'rendered', count: pages.length })
    } catch {
      tell({ type: 'failed' })
    }
  })
  window.addEventListener(
    'scroll',
    () => pages.length > 0 && tell({ type: 'page', index: findCurrentPage(pages, scroller) }),
    { passive: true }
  )
  // 문서를 누른 뒤에는 키 입력이 틀 안으로 와서 바깥 창이 Esc 로 닫히지 않는다.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') tell({ type: 'escape' })
  })

  tell({ type: 'listening' })
}
