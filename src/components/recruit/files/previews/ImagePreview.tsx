'use client'

import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { useObjectUrl } from '@/components/recruit/files/useObjectUrl'

export default function ImagePreview({ blob, name, onFail }: FilePreviewProps) {
  const url = useObjectUrl(blob)
  if (!url) return null

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- 메모리에 있는 그림이라 next/image 를 쓸 수 없다 */}
      <img src={url} alt={name} onError={onFail} className="max-h-[75vh] max-w-full rounded-lg" />
    </div>
  )
}
