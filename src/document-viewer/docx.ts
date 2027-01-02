import { renderAsync } from 'docx-preview'

import { startFrame } from './frame'

const PAGE_CLASS = 'docx'

startFrame(async (data, root) => {
  // 라이브러리가 스타일 자리를 비우고 쓴다. `head` 를 그대로 주면 틀의 기본 스타일까지 지워진다.
  const styles = document.head.appendChild(document.createElement('div'))
  await renderAsync(data, root, styles, {
    className: PAGE_CLASS,
    inWrapper: false,
    useBase64URL: true,
    // 문서 안에 다른 HTML 을 끼워 넣는 기능이다. 지원서에 쓸 일이 없고 조작하기 쉽다.
    renderAltChunks: false
  })
  return Array.from(root.querySelectorAll<HTMLElement>(`section.${PAGE_CLASS}`))
})
