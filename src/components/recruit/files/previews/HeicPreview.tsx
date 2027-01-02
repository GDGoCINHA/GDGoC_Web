'use client'

import { useEffect, useState } from 'react'

import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import ImagePreview from '@/components/recruit/files/previews/ImagePreview'

/** 아이폰 사진. 사파리는 그대로 그리고, 못 그리는 브라우저에서만 변환 라이브러리(약 3MB)를 받는다. */
const toViewable = async (blob: Blob): Promise<Blob> => {
  try {
    ;(await createImageBitmap(blob)).close()
    return blob
  } catch {
    const { heicTo } = await import('heic-to/next')
    return heicTo({ blob, type: 'image/jpeg', quality: 0.9 })
  }
}

export default function HeicPreview({ blob, name, onFail }: FilePreviewProps) {
  const [image, setImage] = useState<Blob | null>(null)

  useEffect(() => {
    let active = true
    toViewable(blob)
      .then((next) => active && setImage(next))
      .catch(() => active && onFail())
    return () => {
      active = false
    }
  }, [blob, onFail])

  return image ? <ImagePreview blob={image} name={name} onFail={onFail} /> : <PreviewLoading />
}
