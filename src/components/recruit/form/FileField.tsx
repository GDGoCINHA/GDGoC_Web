'use client'

import { type ChangeEvent, useState } from 'react'

import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import { describeUploadError, validateUploadSize } from '@/services/board/uploadClient'
import type { RecruitUploadedFile } from '@/types/recruitForm'
import { cn } from '@/utils/cn'

/** 서버 `UploadFilePolicy` 가 받는 형식. */
const ACCEPT =
  '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.hwp,.hwpx,.txt,.csv,.zip,.png,.jpg,.jpeg,.webp,.gif,.heic,.heif'

/** 고르는 즉시 올린다. 제출할 때 한꺼번에 올리면 실패한 파일 때문에 처음부터 다시 내야 한다. */
export function FileField({
  label,
  files,
  maxFiles,
  upload,
  onChange
}: {
  label: string
  files: RecruitUploadedFile[]
  maxFiles: number
  /** 없으면 미리보기라 올리지 않는다. */
  upload?: (file: File) => Promise<RecruitUploadedFile>
  onChange: (files: RecruitUploadedFile[]) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const remaining = maxFiles - files.length
  const disabled = !upload || uploading || remaining <= 0

  const handleSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? [])
    // 같은 파일을 지웠다가 다시 고를 수 있게 비운다.
    event.target.value = ''
    if (!upload || picked.length === 0) return
    const problem =
      picked.length > remaining
        ? `파일은 ${maxFiles}개까지 올릴 수 있습니다.`
        : picked.map(validateUploadSize).find(Boolean)
    if (problem) {
      setError(problem)
      return
    }

    setError(null)
    setUploading(true)
    const results = await Promise.allSettled(picked.map(upload))
    const uploaded = results.flatMap((result) =>
      result.status === 'fulfilled' ? [result.value] : []
    )
    const failure = results.find((result) => result.status === 'rejected')
    if (uploaded.length > 0) onChange([...files, ...uploaded])
    if (failure) setError(describeUploadError(failure.reason))
    setUploading(false)
  }

  return (
    <div className="flex flex-col gap-2.5">
      {files.map((file) => (
        <div
          key={file.key}
          className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(240,234,228,0.14)] px-4 py-3"
        >
          <span className="min-w-0 break-all text-sm text-dusk-ink-200">{file.name}</span>
          <button
            type="button"
            disabled={uploading}
            aria-label={`${file.name} 삭제`}
            onClick={() => onChange(files.filter(({ key }) => key !== file.key))}
            className="shrink-0 text-[13px] text-signal-err disabled:opacity-50"
          >
            삭제
          </button>
        </div>
      ))}
      <label
        aria-busy={uploading}
        className={cn(
          DUSK_GHOST_BUTTON,
          'self-start focus-within:border-ember',
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
        )}
      >
        {uploading ? '올리는 중...' : `파일 추가 (${files.length}/${maxFiles})`}
        <input
          type="file"
          accept={ACCEPT}
          multiple={maxFiles > 1}
          disabled={disabled}
          aria-label={`${label} 파일 추가`}
          onChange={handleSelect}
          className="sr-only"
        />
      </label>
      {error ? (
        <span role="alert" className="text-[13px] text-signal-err">
          {error}
        </span>
      ) : null}
    </div>
  )
}
