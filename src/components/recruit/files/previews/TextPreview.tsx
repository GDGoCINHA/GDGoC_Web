'use client'

import { useEffect, useState } from 'react'

import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { decodeText } from '@/components/recruit/files/previews/decodeText'
import { PreviewNote } from '@/components/recruit/files/previews/PreviewNote'

/** 10MB 를 한 번에 그리면 화면이 멈춘다. */
const MAX_CHARACTERS = 200_000

export default function TextPreview({ blob, onFail }: FilePreviewProps) {
  const [text, setText] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    decodeText(blob)
      .then((next) => active && setText(next))
      .catch(() => active && onFail())
    return () => {
      active = false
    }
  }, [blob, onFail])

  if (text === null) return <PreviewLoading />

  return (
    <>
      {text.length > MAX_CHARACTERS ? (
        <PreviewNote>길어서 앞부분만 보입니다. 전체는 내려받아 확인해 주세요.</PreviewNote>
      ) : null}
      <pre className="whitespace-pre-wrap font-pretendard text-[14px] leading-[1.75] text-dusk-ink-200 [overflow-wrap:anywhere]">
        {text.slice(0, MAX_CHARACTERS)}
      </pre>
    </>
  )
}
