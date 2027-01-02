/** 문서 미리보기 틀(`frame.ts`)과 바깥 화면(`DocumentFrame.tsx`)이 주고받는 말. */

export type DocumentKind = 'docx' | 'pptx'

export type ToFrame = { type: 'render'; data: ArrayBuffer } | { type: 'goTo'; index: number }

export type FromFrame =
  | { type: 'listening' }
  | { type: 'rendered'; count: number }
  | { type: 'page'; index: number }
  | { type: 'escape' }
  | { type: 'failed' }
