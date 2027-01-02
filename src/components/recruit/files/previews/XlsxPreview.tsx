'use client'

import readXlsxFile, { type CellValue, type Sheet } from 'read-excel-file/browser'
import { useEffect, useState } from 'react'

import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { assertSafeArchive } from '@/components/recruit/files/previews/openArchive'
import { SHEET_ROWS_TO_READ, SheetTable } from '@/components/recruit/files/previews/SheetTable'
import { cn } from '@/utils/cn'

/** 엑셀의 날짜에는 시간대가 없어 UTC 로 온다. 한국 시간으로 바꾸면 하루가 밀린다. */
const formatDate = (date: Date): string =>
  date
    .toISOString()
    .replace(/T00:00:00.*|:00\.000Z$/, '')
    .replace('T', ' ')

const formatCell = (value: CellValue | null): string => {
  if (value === null) return ''
  if (value instanceof Date) return formatDate(value)
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  return String(value)
}

export default function XlsxPreview({ blob, onFail }: FilePreviewProps) {
  const [sheets, setSheets] = useState<Sheet[] | null>(null)
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    let active = true
    assertSafeArchive(blob)
      .then(() => readXlsxFile(blob))
      .then((next) => active && setSheets(next))
      .catch(() => active && onFail())
    return () => {
      active = false
    }
  }, [blob, onFail])

  if (!sheets) return <PreviewLoading />

  const rows = (sheets[selected]?.data ?? [])
    .slice(0, SHEET_ROWS_TO_READ)
    .map((row) => row.map(formatCell))

  return (
    <>
      {sheets.length > 1 ? (
        <div role="group" aria-label="시트" className="mb-3 flex gap-1 overflow-x-auto">
          {sheets.map(({ sheet }, index) => (
            <button
              key={sheet}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={cn(
                'shrink-0 rounded-lg px-4 py-2 pointer-coarse:min-h-11 text-[13px] transition-colors',
                index === selected
                  ? 'bg-ember/15 text-ember'
                  : 'text-dusk-ink-700 hover:text-dusk-ink-100'
              )}
            >
              {sheet}
            </button>
          ))}
        </div>
      ) : null}
      <SheetTable rows={rows} />
    </>
  )
}
