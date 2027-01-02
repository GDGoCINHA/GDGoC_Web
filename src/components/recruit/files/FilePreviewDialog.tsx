'use client'

import { type ReactNode, useCallback, useEffect, useState } from 'react'

import { FileBadge } from '@/components/recruit/files/FileBadge'
import { extensionOf, formatFileSize } from '@/components/recruit/files/fileName'
import { PreviewBoundary } from '@/components/recruit/files/PreviewBoundary'
import { findPreview } from '@/components/recruit/files/previewRegistry'
import {
  PREVIEW_EXPIRED_MESSAGE,
  usePreviewExpiry
} from '@/components/recruit/files/usePreviewExpiry'
import DuskDialog from '@/components/ui/dusk/DuskDialog'
import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import {
  describeSubmittedFileError,
  fetchSubmittedFile,
  type SubmittedFileSource
} from '@/services/recruit/recruitFileClient'
import type { RecruitSubmittedFile } from '@/types/recruitForm'
import { saveBlob } from '@/utils/saveBlob'

type PreviewState =
  | { status: 'loading' }
  | { status: 'ready'; blob: Blob }
  /** 받았지만 그릴 수 없다. 내려받기는 된다. */
  | { status: 'unreadable'; blob: Blob }
  | { status: 'failed'; message: string }
  | { status: 'expired' }

const LOADING: PreviewState = { status: 'loading' }

/** 지원서 파일을 사이트 안에서 본다. 열 때마다 서버가 권한을 확인하고, 시간이 지나면 내용을 지운다. */
export function FilePreviewDialog({
  file,
  source,
  onClose
}: {
  file: RecruitSubmittedFile
  source: SubmittedFileSource
  onClose: () => void
}) {
  const [state, setState] = useState<PreviewState>(LOADING)
  const [attempt, setAttempt] = useState(0)
  const blob = 'blob' in state ? state.blob : null
  const Preview = findPreview(file.name)

  useEffect(() => {
    let active = true
    setState(LOADING)
    fetchSubmittedFile(source, file.id)
      .then((next) => active && setState({ status: 'ready', blob: next }))
      .catch(
        (error) =>
          active && setState({ status: 'failed', message: describeSubmittedFileError(error) })
      )
    return () => {
      active = false
    }
  }, [attempt, file.id, source])

  const handleExpire = useCallback(() => setState({ status: 'expired' }), [])
  usePreviewExpiry(blob, handleExpire)

  const handleFail = useCallback(
    () =>
      setState((current) =>
        current.status === 'ready' ? { status: 'unreadable', blob: current.blob } : current
      ),
    []
  )

  const reopen = (
    <button
      type="button"
      onClick={() => setAttempt((count) => count + 1)}
      className={DUSK_GHOST_BUTTON}
    >
      다시 열기
    </button>
  )

  return (
    <DuskDialog
      title={file.name}
      description={[extensionOf(file.name).toUpperCase(), blob && formatFileSize(blob.size)]
        .filter(Boolean)
        .join(' · ')}
      size="lg"
      dismissible
      actions={
        <button
          type="button"
          disabled={!blob}
          onClick={() => blob && saveBlob(blob, file.name)}
          className="whitespace-nowrap rounded-full bg-ember px-[18px] py-2 text-[13px] font-medium text-ember-ink transition-colors hover:bg-dusk-ink-100 disabled:opacity-50"
        >
          다운로드
        </button>
      }
      onClose={onClose}
    >
      <div className="min-h-[60vh]">
        {state.status === 'loading' ? <Notice>불러오는 중…</Notice> : null}
        {state.status === 'ready' && Preview ? (
          <PreviewBoundary onFail={handleFail}>
            <Preview blob={state.blob} name={file.name} onFail={handleFail} />
          </PreviewBoundary>
        ) : null}
        {state.status === 'unreadable' ? (
          <Notice>
            <FileBadge name={file.name} className="size-[72px] rounded-2xl text-[18px]" />
            <span className="text-dusk-ink-100">미리보기를 표시할 수 없는 파일입니다.</span>
            <span>손상되었거나 암호가 걸린 파일일 수 있습니다. 내려받아 확인해 주세요.</span>
          </Notice>
        ) : null}
        {state.status === 'failed' ? (
          <Notice role="alert">
            {state.message}
            {reopen}
          </Notice>
        ) : null}
        {state.status === 'expired' ? (
          <Notice role="alert">
            {PREVIEW_EXPIRED_MESSAGE}
            {reopen}
          </Notice>
        ) : null}
      </div>
    </DuskDialog>
  )
}

function Notice({ role, children }: { role?: 'alert'; children: ReactNode }) {
  return (
    <div
      role={role}
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 break-keep text-center text-[14px] leading-[1.6] text-dusk-ink-600"
    >
      {children}
    </div>
  )
}
