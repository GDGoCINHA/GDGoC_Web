import type { AttachmentDraft } from '@/components/board/AttachmentUploader'
import type { AttachmentEntry, AttachmentResponse } from '@/types/board'

const createDraftId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`

/**
 * 예전 서버의 첨부 응답에는 kind 가 없었다({id, fileUrl, fileName} 뿐). 그대로 복원하면
 * 저장할 때 링크로 취급되어 { url: undefined } 를 보내고 서버가 400 을 준다.
 * 그 시절에는 링크 첨부가 없었으므로 파일 흔적이 있으면 FILE 로 본다.
 */
const resolveKind = (attachment: AttachmentResponse): AttachmentDraft['kind'] =>
  attachment.kind ?? (attachment.fileKey || attachment.fileName ? 'FILE' : 'LINK')

/** 서버가 준 첨부를 수정 화면의 편집 상태로 바꾼다. */
export const toAttachmentDrafts = (attachments: AttachmentResponse[]): AttachmentDraft[] =>
  attachments.map((attachment) => ({
    id: createDraftId(),
    kind: resolveKind(attachment),
    fileName: attachment.fileName ?? undefined,
    fileKey: attachment.fileKey ?? undefined,
    url: attachment.url ?? undefined,
    status: 'done' as const
  }))

/** 저장 요청에 실을 첨부. 업로드가 끝난 것만 보낸다. */
export const toAttachmentEntries = (drafts: AttachmentDraft[]): AttachmentEntry[] =>
  drafts
    .filter((item) => item.status === 'done')
    .map((item) =>
      item.kind === 'FILE' ? { fileKey: item.fileKey, fileName: item.fileName } : { url: item.url }
    )
