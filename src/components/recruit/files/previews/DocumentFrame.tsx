'use client'

import { useEffect, useRef, useState } from 'react'

import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import { assertSafeArchive } from '@/components/recruit/files/previews/openArchive'
import { Pager } from '@/components/recruit/files/previews/Pager'
import type { DocumentKind, FromFrame, ToFrame } from '@/document-viewer/protocol'
import { cn } from '@/utils/cn'

/**
 * 틀에 처음 넣는 문서.
 *
 * 우리 스크립트만 돌고 밖으로 아무 요청도 못 보낸다. 조작된 문서가 심은 `onerror` 같은 코드는 막힌다.
 */
const frameHtml = (kind: DocumentKind): string => {
  const script = `${window.location.origin}/document-viewer/${kind}.js`
  const policy = [
    "default-src 'none'",
    `script-src ${script}`,
    "style-src 'unsafe-inline'",
    'img-src data: blob:',
    'media-src data: blob:',
    'font-src data: blob:'
  ].join('; ')
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<style>body{margin:0;background:transparent}section{background:white}section,.pptx-preview-slide-wrapper{margin:0 auto 12px!important}.pptx-preview-wrapper{background:transparent!important}</style>
</head><body><script src="${script}"></script></body></html>`
}

/** DOCX·PPTX 를 사이트와 떨어진 틀 안에 그린다. 틀은 로그인 정보에 닿지 못한다. */
export function DocumentFrame({
  kind,
  blob,
  title,
  unit,
  onFail
}: {
  kind: DocumentKind
  blob: Blob
  title: string
  unit: string
  onFail: () => void
}) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [html, setHtml] = useState<string | null>(null)
  const [count, setCount] = useState(0)
  const [current, setCurrent] = useState(0)

  // 틀 안은 출처가 없어 `*` 로 보낼 수밖에 없다. 받는 쪽은 언제나 우리가 만든 틀이다.
  const tell = (message: ToFrame) => frameRef.current?.contentWindow?.postMessage(message, '*')

  useEffect(() => {
    let active = true
    let sent = false

    const handleMessage = async ({ source, data }: MessageEvent<FromFrame>) => {
      if (source !== frameRef.current?.contentWindow) return
      if (data.type === 'listening') {
        // 문서가 틀을 다른 곳으로 옮겨 다시 달라고 해도 내용은 한 번만 준다.
        if (sent) return
        sent = true
        const buffer = await blob.arrayBuffer()
        if (active) tell({ type: 'render', data: buffer })
      } else if (data.type === 'rendered') setCount(data.count)
      else if (data.type === 'page') setCurrent(data.index)
      else if (data.type === 'failed') onFail()
      else if (data.type === 'escape') {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      }
    }

    window.addEventListener('message', handleMessage)
    assertSafeArchive(blob)
      .then(() => active && setHtml(frameHtml(kind)))
      .catch(() => active && onFail())
    return () => {
      active = false
      window.removeEventListener('message', handleMessage)
    }
  }, [blob, kind, onFail])

  const ready = count > 0

  return (
    <div className="relative flex flex-1 flex-col">
      {ready ? null : <PreviewLoading />}
      {html ? (
        <iframe
          ref={frameRef}
          title={title}
          srcDoc={html}
          sandbox="allow-scripts"
          // 다 그리기 전에도 너비가 있어야 쪽 크기를 잴 수 있다. 감추지 않고 투명하게 둔다.
          // 사이트는 어두운 화면이라, 밝은 문서임을 적지 않으면 브라우저가 쪽 사이까지 하얗게 칠한다.
          className={cn(
            'absolute inset-0 size-full [color-scheme:light]',
            ready ? '' : 'pointer-events-none opacity-0'
          )}
        />
      ) : null}
      <Pager
        count={count}
        current={current}
        unit={unit}
        onGo={(index) => tell({ type: 'goTo', index })}
        className="absolute inset-x-0 bottom-3"
      />
    </div>
  )
}
