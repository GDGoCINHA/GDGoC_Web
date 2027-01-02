import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

import { extensionOf } from '@/components/recruit/files/fileName'
import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'

export type FilePreviewProps = {
  blob: Blob
  name: string
  /** 깨졌거나 암호가 걸려 그릴 수 없을 때 부른다. 미리보기 대신 다운로드 안내가 나온다. */
  onFail: () => void
}

/** 열 때만 받는다. 형식마다 필요한 라이브러리가 커서 지원서 화면에 미리 싣지 않는다. */
const ImagePreview = dynamic(() => import('@/components/recruit/files/previews/ImagePreview'), {
  loading: PreviewLoading
})
const PdfPreview = dynamic(() => import('@/components/recruit/files/previews/PdfPreview'), {
  loading: PreviewLoading
})
const TextPreview = dynamic(() => import('@/components/recruit/files/previews/TextPreview'), {
  loading: PreviewLoading
})
const CsvPreview = dynamic(() => import('@/components/recruit/files/previews/CsvPreview'), {
  loading: PreviewLoading
})
const DocxPreview = dynamic(() => import('@/components/recruit/files/previews/DocxPreview'), {
  loading: PreviewLoading
})
const PptxPreview = dynamic(() => import('@/components/recruit/files/previews/PptxPreview'), {
  loading: PreviewLoading
})
const XlsxPreview = dynamic(() => import('@/components/recruit/files/previews/XlsxPreview'), {
  loading: PreviewLoading
})
const ZipPreview = dynamic(() => import('@/components/recruit/files/previews/ZipPreview'), {
  loading: PreviewLoading
})
const HeicPreview = dynamic(() => import('@/components/recruit/files/previews/HeicPreview'), {
  loading: PreviewLoading
})

/**
 * 확장자 → 미리보기. **형식을 늘릴 때 고치는 유일한 곳이다.**
 * 여기 없는 형식은 카드를 누르면 바로 내려받는다.
 */
const PREVIEWS: Record<string, ComponentType<FilePreviewProps>> = {
  pdf: PdfPreview,
  png: ImagePreview,
  jpg: ImagePreview,
  jpeg: ImagePreview,
  gif: ImagePreview,
  webp: ImagePreview,
  txt: TextPreview,
  csv: CsvPreview,
  docx: DocxPreview,
  pptx: PptxPreview,
  xlsx: XlsxPreview,
  zip: ZipPreview,
  heic: HeicPreview,
  heif: HeicPreview
}

export const findPreview = (name: string): ComponentType<FilePreviewProps> | null =>
  PREVIEWS[extensionOf(name)] ?? null

/** 서버 `ImageThumbnailer` 가 작은 그림을 만드는 형식. */
const THUMBNAIL_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif'])

export const hasThumbnail = (name: string): boolean => THUMBNAIL_EXTENSIONS.has(extensionOf(name))
