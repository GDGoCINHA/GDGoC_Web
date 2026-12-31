'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { AttachmentUploader } from '@/components/board/AttachmentUploader'
import { BoardFormHeader } from '@/components/board/BoardPageHeader'
import { GdgSiteHeader } from '@/components/ui/design-system'
import {
  DUSK_CANCEL_BUTTON,
  DUSK_INPUT,
  DUSK_SUBMIT_BUTTON,
  DUSK_TEXTAREA,
  DuskField
} from '@/components/ui/dusk/DuskForm'
import type { BoardForm } from '@/hooks/useBoardForm'

export interface BoardFormLayoutProps {
  form: BoardForm
  heading: string
  /** 목록 경로. */
  listHref: string
  cancelHref: string
  submitLabel: string
  submittingLabel: string
  onSubmit: () => void
  /** 제목과 내용 사이에 들어갈 게시판별 칸. */
  children?: ReactNode
  /** 내용과 첨부 사이에 들어갈 게시판별 칸. */
  afterContent?: ReactNode
  contentRows?: number
}

/** 게시글 작성·수정 화면. 제목·내용·첨부와 버튼은 세 게시판이 같다. */
export function BoardFormLayout({
  form,
  heading,
  listHref,
  cancelHref,
  submitLabel,
  submittingLabel,
  onSubmit,
  children,
  afterContent,
  contentRows = 14
}: BoardFormLayoutProps) {
  return (
    <main className="min-h-screen">
      <GdgSiteHeader />
      <div className="mx-auto w-full max-w-[720px] px-[clamp(20px,5vw,44px)] pb-[100px] pt-11">
        <BoardFormHeader backHref={listHref} title={heading} />

        <div className="mt-[34px] flex flex-col gap-[22px]">
          <DuskField label="제목">
            <input
              type="text"
              placeholder="제목을 입력하세요"
              value={form.title}
              onChange={(event) => form.setTitle(event.target.value)}
              className={DUSK_INPUT}
            />
          </DuskField>

          {children}

          <DuskField
            label="내용"
            hint={
              form.contentImageUploading
                ? '이미지 올리는 중...'
                : '이미지를 복사해 붙여넣으면 그 자리에 들어갑니다.'
            }
          >
            <textarea
              rows={contentRows}
              placeholder="내용을 입력하세요"
              value={form.content}
              onChange={(event) => form.setContent(event.target.value)}
              onPaste={form.handleContentPaste}
              className={DUSK_TEXTAREA}
            />
          </DuskField>

          {afterContent}

          <div className="flex flex-col gap-3">
            <span className="text-[13px] tracking-[0.06em] text-dusk-ink-400">첨부</span>
            <AttachmentUploader
              attachments={form.attachments}
              onChange={form.setAttachments}
              apiClient={form.apiClient}
              s3key={form.s3key}
            />
          </div>

          {form.errorMessage && <p className="text-sm text-signal-err">{form.errorMessage}</p>}

          <div className="mt-1.5 flex gap-2.5">
            <button
              type="button"
              onClick={onSubmit}
              disabled={form.submitting}
              aria-busy={form.submitting}
              className={DUSK_SUBMIT_BUTTON}
            >
              {form.submitting ? submittingLabel : submitLabel}
            </button>
            <Link href={cancelHref} className={DUSK_CANCEL_BUTTON}>
              취소
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
