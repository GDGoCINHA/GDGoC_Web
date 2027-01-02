'use client'

import { useEffect, useState } from 'react'

import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { openArchive } from '@/components/recruit/files/previews/openArchive'
import { PreviewNote } from '@/components/recruit/files/previews/PreviewNote'

/** 파일이 수만 개일 수 있다. */
const MAX_ENTRIES = 1000

/** 안에 든 파일의 이름만 보인다. 압축은 풀지 않는다. */
export default function ZipPreview({ blob, onFail }: FilePreviewProps) {
  const [names, setNames] = useState<string[] | null>(null)

  useEffect(() => {
    let active = true
    openArchive(blob)
      .then(({ files }) => {
        const entries = Object.values(files).filter((entry) => !entry.dir)
        if (active) setNames(entries.map((entry) => entry.name).sort())
      })
      .catch(() => active && onFail())
    return () => {
      active = false
    }
  }, [blob, onFail])

  if (!names) return <PreviewLoading />

  return (
    <>
      <PreviewNote>
        파일 {names.length}개가 들어 있습니다.
        {names.length > MAX_ENTRIES ? ` ${MAX_ENTRIES}개까지만 보입니다.` : ''} 내용은 내려받아
        확인해 주세요.
      </PreviewNote>
      <ul className="divide-y divide-dusk-line-soft text-[14px] text-dusk-ink-200">
        {names.slice(0, MAX_ENTRIES).map((name) => (
          <li key={name} className="py-2.5 [overflow-wrap:anywhere]">
            {name}
          </li>
        ))}
      </ul>
    </>
  )
}
