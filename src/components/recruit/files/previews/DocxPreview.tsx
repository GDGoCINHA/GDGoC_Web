'use client'

import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { DocumentFrame } from '@/components/recruit/files/previews/DocumentFrame'

export default function DocxPreview({ blob, name, onFail }: FilePreviewProps) {
  return <DocumentFrame kind="docx" blob={blob} title={name} unit="쪽" onFail={onFail} />
}
