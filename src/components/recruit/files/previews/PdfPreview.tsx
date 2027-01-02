'use client'

import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
  type PDFPageProxy,
  version
} from 'pdfjs-dist/legacy/build/pdf.mjs'
import { useEffect, useRef, useState } from 'react'

import { PagedView } from '@/components/recruit/files/previews/PagedView'
import { PreviewNote } from '@/components/recruit/files/previews/PreviewNote'
import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'

/** `scripts/copy-pdfjs-assets.mjs` 가 빌드 전에 옮겨 둔다. */
const ASSET_PATH = `/static/pdfjs/${version}`

GlobalWorkerOptions.workerSrc = `${ASSET_PATH}/pdf.worker.min.js`

/** 아이폰은 캔버스가 이보다 크면 빈 화면을 그린다. */
const MAX_CANVAS_PIXELS = 16_000_000

/** 쪽마다 자리를 만들어 둔다. 내용 없이 쪽만 수만 개인 파일이면 자리만으로도 화면이 멈춘다. */
const MAX_PAGES = 300

/** A4 세로. 쪽 크기를 알기 전에 자리를 잡아 둔다. */
const DEFAULT_ASPECT_RATIO = 210 / 297

export default function PdfPreview({ blob, onFail }: FilePreviewProps) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null)

  useEffect(() => {
    let active = true
    let task: ReturnType<typeof getDocument> | null = null
    blob
      .arrayBuffer()
      .then((data) => {
        if (!active) return
        task = getDocument({
          data,
          cMapUrl: `${ASSET_PATH}/cmaps/`,
          standardFontDataUrl: `${ASSET_PATH}/standard_fonts/`,
          wasmUrl: `${ASSET_PATH}/wasm/`
        })
        return task.promise.then((next) => active && setDocument(next))
      })
      .catch(() => active && onFail())
    return () => {
      active = false
      void task?.destroy()
    }
  }, [blob, onFail])

  if (!document) return <PreviewLoading />

  return (
    <>
      {document.numPages > MAX_PAGES ? (
        <PreviewNote>
          {document.numPages}쪽 중 {MAX_PAGES}쪽까지만 보입니다. 전체는 내려받아 확인해 주세요.
        </PreviewNote>
      ) : null}
      <PagedView
        count={Math.min(document.numPages, MAX_PAGES)}
        unit="쪽"
        renderPage={(index, visible) => (
          <PdfPage document={document} pageNumber={index + 1} visible={visible} onFail={onFail} />
        )}
      />
    </>
  )
}

/** 보이는 동안만 그림을 들고 있는다. 수백 쪽을 모두 들고 있으면 휴대폰 브라우저가 꺼진다. */
function PdfPage({
  document,
  pageNumber,
  visible,
  onFail
}: {
  document: PDFDocumentProxy
  pageNumber: number
  visible: boolean
  onFail: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [aspectRatio, setAspectRatio] = useState(DEFAULT_ASPECT_RATIO)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!visible || !canvas) return
    let active = true
    let task: ReturnType<PDFPageProxy['render']> | null = null

    document
      .getPage(pageNumber)
      .then((page) => {
        if (!active) return
        const size = page.getViewport({ scale: 1 })
        setAspectRatio(size.width / size.height)
        const fitWidth = (canvas.clientWidth * window.devicePixelRatio) / size.width
        const limit = Math.sqrt(MAX_CANVAS_PIXELS / (size.width * size.height))
        const viewport = page.getViewport({ scale: Math.min(fitWidth, limit) })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        task = page.render({ canvas, viewport })
        return task.promise
      })
      // 화면 밖으로 나가 그리기를 멈춘 것도 여기로 온다. 그건 실패가 아니다.
      .catch(() => active && onFail())

    return () => {
      active = false
      task?.cancel()
      canvas.width = 0
      canvas.height = 0
    }
  }, [document, onFail, pageNumber, visible])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`${pageNumber}쪽`}
      style={{ aspectRatio }}
      className="block w-full rounded-md bg-white"
    />
  )
}
