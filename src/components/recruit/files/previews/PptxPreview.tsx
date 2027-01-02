'use client'

import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { DocumentFrame } from '@/components/recruit/files/previews/DocumentFrame'
import { PreviewNote } from '@/components/recruit/files/previews/PreviewNote'

export default function PptxPreview({ blob, name, onFail }: FilePreviewProps) {
  return (
    <>
      <PreviewNote>
        글꼴, 도형, 차트는 원본과 다르게 보일 수 있습니다. 정확한 모양은 내려받아 확인해 주세요.
      </PreviewNote>
      <DocumentFrame kind="pptx" blob={blob} title={name} unit="장" onFail={onFail} />
    </>
  )
}
