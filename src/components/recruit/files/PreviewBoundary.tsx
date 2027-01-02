'use client'

import { Component, type ReactNode } from 'react'

/** 미리보기가 예상 못 한 파일에 무너져도 지원서 화면은 남긴다. 라이브러리를 받지 못했을 때도 여기로 온다. */
export class PreviewBoundary extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
