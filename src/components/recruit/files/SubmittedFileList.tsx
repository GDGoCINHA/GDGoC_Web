'use client'

import { useState } from 'react'

import { FilePreviewDialog } from '@/components/recruit/files/FilePreviewDialog'
import { SubmittedFileCard } from '@/components/recruit/files/SubmittedFileCard'
import type { SubmittedFileSource } from '@/services/recruit/recruitFileClient'
import type { RecruitSubmittedFile } from '@/types/recruitForm'

/** 제출한 지원서에 붙은 파일. 운영 페이지와 마이페이지가 함께 쓴다. */
export function SubmittedFileList({
  files,
  source
}: {
  files: RecruitSubmittedFile[]
  source: SubmittedFileSource
}) {
  const [opened, setOpened] = useState<RecruitSubmittedFile | null>(null)

  return (
    <>
      <ul className="flex flex-col gap-2">
        {files.map((file) => (
          <li key={file.id}>
            <SubmittedFileCard file={file} source={source} onPreview={() => setOpened(file)} />
          </li>
        ))}
      </ul>
      {opened ? (
        <FilePreviewDialog file={opened} source={source} onClose={() => setOpened(null)} />
      ) : null}
    </>
  )
}
