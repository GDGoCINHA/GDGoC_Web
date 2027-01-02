'use client'

import { useCallback, useEffect, useState } from 'react'

import { FileBadge } from '@/components/recruit/files/FileBadge'
import { findPreview, hasThumbnail } from '@/components/recruit/files/previewRegistry'
import { useObjectUrl } from '@/components/recruit/files/useObjectUrl'
import { usePreviewExpiry } from '@/components/recruit/files/usePreviewExpiry'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import { toast } from '@/lib/toast'
import {
  describeSubmittedFileError,
  fetchSubmittedFile,
  fetchSubmittedThumbnail,
  type SubmittedFileSource
} from '@/services/recruit/recruitFileClient'
import type { RecruitSubmittedFile } from '@/types/recruitForm'
import { saveBlob } from '@/utils/saveBlob'

const CARD_CLASS =
  'flex w-full items-center gap-3 rounded-xl border border-dusk-line bg-dusk-field px-3 py-2.5 text-left transition-colors hover:border-ember disabled:opacity-60'

const THUMBNAIL_CLASS = 'size-11 shrink-0 rounded-lg'

type SubmittedFileCardProps = {
  file: RecruitSubmittedFile
  source: SubmittedFileSource
  onPreview: () => void
}

/** 파일 한 개. 미리보기를 지원하면 미리보기를 열고, 아니면 바로 내려받는다. */
export function SubmittedFileCard({ file, source, onPreview }: SubmittedFileCardProps) {
  const [downloading, setDownloading] = useState(false)

  if (file.externalUrl) {
    return (
      <SafeExternalLink href={file.externalUrl} className={CARD_CLASS}>
        <CardContent file={file} source={source} action="새 탭에서 열기" />
      </SafeExternalLink>
    )
  }

  const canPreview = findPreview(file.name) !== null

  const download = async () => {
    setDownloading(true)
    try {
      saveBlob(await fetchSubmittedFile(source, file.id), file.name)
    } catch (error) {
      toast.error(describeSubmittedFileError(error))
    } finally {
      setDownloading(false)
    }
  }

  return (
    <button
      type="button"
      disabled={downloading}
      aria-busy={downloading}
      onClick={canPreview ? onPreview : download}
      className={CARD_CLASS}
    >
      <CardContent file={file} source={source} action={canPreview ? '미리보기' : '다운로드'} />
    </button>
  )
}

function CardContent({
  file,
  source,
  action
}: Pick<SubmittedFileCardProps, 'file' | 'source'> & { action: string }) {
  return (
    <>
      <Thumbnail file={file} source={source} />
      <span className="flex min-w-0 flex-1 items-center gap-3 mobile:flex-col mobile:items-start mobile:gap-0.5">
        <span
          title={file.name}
          className="line-clamp-2 min-w-0 text-[14px] pc:flex-1 leading-[1.5] text-dusk-ink-100 [overflow-wrap:anywhere]"
        >
          {file.name}
        </span>
        <span className="shrink-0 text-[13px] text-dusk-ink-700">{action}</span>
      </span>
    </>
  )
}

/** 그림 파일이면 작은 그림, 아니거나 받지 못했거나 시간이 지났으면 확장자 네모. */
function Thumbnail({ file, source }: Pick<SubmittedFileCardProps, 'file' | 'source'>) {
  const [blob, setBlob] = useState<Blob | null>(null)
  const url = useObjectUrl(blob)
  const handleExpire = useCallback(() => setBlob(null), [])
  usePreviewExpiry(blob, handleExpire)
  const available = hasThumbnail(file.name) && !file.externalUrl

  useEffect(() => {
    if (!available) return
    let active = true
    fetchSubmittedThumbnail(source, file.id)
      .then((next) => active && setBlob(next))
      // 없어도 파일은 열 수 있다. 확장자 네모로 충분하다.
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [available, file.id, source])

  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- 메모리에 있는 그림이라 next/image 를 쓸 수 없다
    <img src={url} alt="" className={`${THUMBNAIL_CLASS} object-cover`} />
  ) : (
    <FileBadge name={file.name} className={`${THUMBNAIL_CLASS} text-[11px]`} />
  )
}
