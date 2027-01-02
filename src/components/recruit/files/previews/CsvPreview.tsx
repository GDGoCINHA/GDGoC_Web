'use client'

import { useEffect, useState } from 'react'

import { PreviewLoading } from '@/components/recruit/files/PreviewNotice'
import type { FilePreviewProps } from '@/components/recruit/files/previewRegistry'
import { decodeText } from '@/components/recruit/files/previews/decodeText'
import { parseCsv } from '@/components/recruit/files/previews/parseCsv'
import {
  SHEET_COLUMNS_TO_READ,
  SHEET_ROWS_TO_READ,
  SheetTable
} from '@/components/recruit/files/previews/SheetTable'

export default function CsvPreview({ blob, onFail }: FilePreviewProps) {
  const [rows, setRows] = useState<string[][] | null>(null)

  useEffect(() => {
    let active = true
    decodeText(blob)
      .then((text) => active && setRows(parseCsv(text, SHEET_ROWS_TO_READ, SHEET_COLUMNS_TO_READ)))
      .catch(() => active && onFail())
    return () => {
      active = false
    }
  }, [blob, onFail])

  return rows ? <SheetTable rows={rows} /> : <PreviewLoading />
}
