'use client'

import { useState } from 'react'

import {
  FieldLabel,
  formatDateTime,
  REVIEW_INPUT
} from '@/components/admin/core-applications/reviewUi'
import type { RunReviewAction } from '@/components/admin/core-applications/useCoreReview'
import {
  ADMIN_ACCENT_BUTTON_SM,
  ADMIN_GHOST_BUTTON
} from '@/components/admin/dashboard/adminStyles'
import type {
  CoreReviewNote,
  CoreReviewNoteInput,
  CoreReviewNoteKind
} from '@/types/recruitCoreReview'

const MAX_QUESTION_LENGTH = 500
const MAX_CONTENT_LENGTH = 3000

const TEXT_BUTTON =
  'text-[13px] text-admin-ink-dim transition-colors duration-200 hover:text-admin-ink disabled:opacity-40'

function NoteForm({
  withQuestion,
  initial,
  submitLabel,
  busy,
  submitting,
  onSubmit,
  onCancel
}: {
  /** 질문과 답변을 나눠 적는지. */
  withQuestion: boolean
  initial?: CoreReviewNoteInput
  submitLabel: string
  busy: boolean
  /** 이 칸의 내용을 보내는 중인지. */
  submitting: boolean
  onSubmit: (input: CoreReviewNoteInput) => Promise<boolean>
  onCancel?: () => void
}) {
  const [question, setQuestion] = useState(initial?.question ?? '')
  const [content, setContent] = useState(initial?.content ?? '')
  const ready = content.trim() !== '' && (!withQuestion || question.trim() !== '')

  const submit = async () => {
    const saved = await onSubmit({
      question: withQuestion ? question.trim() : null,
      content: content.trim()
    })
    if (saved && !initial) {
      setQuestion('')
      setContent('')
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      {withQuestion ? (
        <FieldLabel label="질문">
          <input
            type="text"
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            onChange={(event) => setQuestion(event.target.value)}
            className={REVIEW_INPUT}
          />
        </FieldLabel>
      ) : null}
      <FieldLabel label={withQuestion ? '지원자 답변' : '댓글'}>
        <textarea
          rows={withQuestion ? 4 : 2}
          value={content}
          maxLength={MAX_CONTENT_LENGTH}
          onChange={(event) => setContent(event.target.value)}
          className={REVIEW_INPUT}
        />
      </FieldLabel>
      <div className="flex justify-end gap-2">
        {onCancel ? (
          <button type="button" onClick={onCancel} disabled={busy} className={ADMIN_GHOST_BUTTON}>
            취소
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => void submit()}
          disabled={!ready || busy}
          aria-busy={submitting}
          className={ADMIN_ACCENT_BUTTON_SM}
        >
          {submitLabel}
        </button>
      </div>
    </div>
  )
}

/** 한 종류의 심사 기록. 적은 사람만 고치거나 지울 수 있다. */
export function ReviewNotes({
  kind,
  notes,
  canEdit,
  pending,
  run
}: {
  kind: CoreReviewNoteKind
  notes: CoreReviewNote[]
  canEdit: boolean
  /** 처리 중인 동작의 key. 없으면 null 이다. */
  pending: string | null
  run: RunReviewAction
}) {
  const busy = pending !== null
  const [editingId, setEditingId] = useState<number | null>(null)
  const withQuestion = kind === 'INTERVIEW_QNA'
  const items = notes.filter((note) => note.kind === kind)

  const remove = (id: number) => {
    if (window.confirm('이 기록을 지울까요?')) {
      void run(`note-delete-${id}`, (client) => client.deleteNote(id), '기록을 지웠습니다.')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {items.length === 0 ? (
        <p className="text-[14px] text-admin-ink-dim">아직 남긴 기록이 없습니다.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((note) => (
            <li key={note.id} className="rounded-xl border border-admin-line-soft px-4 py-3">
              {editingId === note.id ? (
                <NoteForm
                  withQuestion={withQuestion}
                  initial={note}
                  submitLabel="수정"
                  busy={busy}
                  submitting={pending === `note-${note.id}`}
                  onCancel={() => setEditingId(null)}
                  onSubmit={async (input) => {
                    const saved = await run(
                      `note-${note.id}`,
                      (client) => client.updateNote(note.id, input),
                      '기록을 수정했습니다.'
                    )
                    if (saved) setEditingId(null)
                    return saved
                  }}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
                    <span className="text-admin-ink">{note.authorName}</span>
                    <span className="tabular-nums text-admin-ink-dim">
                      {formatDateTime(note.createdAt)}
                    </span>
                    {canEdit && note.mine ? (
                      <span className="ml-auto flex gap-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setEditingId(note.id)}
                          className={TEXT_BUTTON}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          aria-busy={pending === `note-delete-${note.id}`}
                          onClick={() => remove(note.id)}
                          className={TEXT_BUTTON}
                        >
                          삭제
                        </button>
                      </span>
                    ) : null}
                  </div>
                  {note.question ? (
                    <p className="mt-2 whitespace-pre-wrap break-words text-[14px] font-medium text-admin-ink">
                      Q. {note.question}
                    </p>
                  ) : null}
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-[14px] leading-[1.7] text-admin-ink-muted">
                    {note.question ? `A. ${note.content}` : note.content}
                  </p>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {canEdit ? (
        <NoteForm
          withQuestion={withQuestion}
          submitLabel={withQuestion ? '질문과 답변 추가' : '댓글 남기기'}
          busy={busy}
          submitting={pending === `note-add-${kind}`}
          onSubmit={(input) =>
            run(
              `note-add-${kind}`,
              (client) => client.addNote(kind, input),
              withQuestion ? '질문과 답변을 추가했습니다.' : '댓글을 남겼습니다.'
            )
          }
        />
      ) : null}
    </div>
  )
}
