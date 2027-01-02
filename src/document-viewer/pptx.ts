import { init } from 'pptx-preview'

import { startFrame } from './frame'

/** 제목이 없는 차트에 라이브러리가 넣는 중국어 기본 제목. */
const DEFAULT_CHART_TITLE = '图表标题'

const clearDefaultChartTitles = (root: HTMLElement) => {
  for (const text of Array.from(root.querySelectorAll('svg text'))) {
    if (text.textContent === DEFAULT_CHART_TITLE) text.textContent = ''
  }
}

startFrame(async (data, root) => {
  await init(root, { mode: 'list', width: window.innerWidth }).preview(data)
  // 차트는 라이브러리가 다음 차례(setTimeout 0)에 그린다.
  await new Promise((resolve) => setTimeout(resolve))
  clearDefaultChartTitles(root)
  return Array.from(root.querySelectorAll<HTMLElement>('.pptx-preview-slide-wrapper'))
})
