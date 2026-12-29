'use client'

import type { AxiosInstance } from 'axios'
import { useCallback } from 'react'

import {
  EditorSection,
  LinesField,
  SaveBar,
  TextField,
  trimLines,
  trimToNull
} from '@/components/admin/recruit/fields'
import { useDocumentDraft } from '@/components/admin/recruit/useDocumentDraft'
import {
  DuskField,
  DUSK_CHIP,
  DUSK_CHIP_ACTIVE,
  DUSK_GHOST_BUTTON
} from '@/components/ui/dusk/DuskForm'
import { RECRUIT_GUIDE_PATH, saveRecruitGuide } from '@/services/recruit/recruitFormClient'
import type { MemberRecruitMode, RecruitDocument, RecruitGuide } from '@/types/recruitForm'

const MODE_OPTIONS: { mode: MemberRecruitMode; label: string }[] = [
  { mode: 'ALWAYS', label: '상시 모집' },
  { mode: 'PERIOD', label: '기간 모집 (날짜 표시)' }
]

const cleanGuide = (guide: RecruitGuide): RecruitGuide => ({
  memberRecruit: guide.memberRecruit,
  fee: {
    ...guide.fee,
    amount: guide.fee.amount.trim(),
    account: guide.fee.account.trim(),
    notes: trimLines(guide.fee.notes),
    footnote: trimToNull(guide.fee.footnote)
  },
  chatNotes: trimLines(guide.chatNotes),
  coreInterviewNotes: trimLines(guide.coreInterviewNotes),
  coreActivityNotes: trimLines(guide.coreActivityNotes)
})

const CONFIRM_SAVE = '저장하면 랜딩과 지원 화면에 바로 반영됩니다. 계속할까요?'

/** 모집 화면의 안내 문구를 고친다. 날짜는 모집 일정 탭에서 정한다. */
export function GuideEditor({ apiClient }: { apiClient: AxiosInstance }) {
  const send = useCallback(
    (document: RecruitDocument<RecruitGuide>) => saveRecruitGuide(apiClient, document),
    [apiClient]
  )
  const { saved, draft, dirty, saving, message, error, load, change, save } = useDocumentDraft(
    RECRUIT_GUIDE_PATH,
    send
  )

  if (!draft || !saved) {
    return (
      <div className="flex flex-col items-start gap-4 text-[15px] text-dusk-ink-800">
        {error ?? '불러오는 중...'}
        {error ? (
          <button type="button" onClick={load} className={DUSK_GHOST_BUTTON}>
            다시 시도
          </button>
        ) : null}
      </div>
    )
  }

  const patchMember = (next: Partial<RecruitGuide['memberRecruit']>) =>
    change({ ...draft, memberRecruit: { ...draft.memberRecruit, ...next } })
  const patchFee = (next: Partial<RecruitGuide['fee']>) =>
    change({ ...draft, fee: { ...draft.fee, ...next } })

  const handleSave = () => {
    const cleaned = cleanGuide(draft)
    // 계좌를 잘못 적으면 회비가 엉뚱한 곳으로 간다. 바뀐 값을 그대로 보여주고 한 번 더 묻는다.
    const accountWarning =
      cleaned.fee.account !== saved.fee.account
        ? `입금 계좌가 바뀝니다. 다시 확인해 주세요.\n\n이전: ${saved.fee.account}\n변경: ${cleaned.fee.account}\n\n`
        : ''
    if (window.confirm(accountWarning + CONFIRM_SAVE)) void save(cleaned)
  }

  const handleReset = () => {
    if (dirty && !window.confirm('저장하지 않은 변경을 버리고 저장본을 다시 불러올까요?')) return
    void load()
  }

  return (
    <div className="flex flex-col gap-7">
      <EditorSection
        title="부원 모집 표시"
        description="랜딩, 지원 종류 선택, 부원 지원서에 보입니다. 지원 버튼을 여닫는 것은 모집 일정 탭의 기간입니다."
      >
        <DuskField label="표시 방식" group>
          <div className="flex flex-wrap gap-2">
            {MODE_OPTIONS.map(({ mode, label }) => (
              <button
                key={mode}
                type="button"
                aria-pressed={draft.memberRecruit.mode === mode}
                onClick={() => patchMember({ mode })}
                className={draft.memberRecruit.mode === mode ? DUSK_CHIP_ACTIVE : DUSK_CHIP}
              >
                {label}
              </button>
            ))}
          </div>
        </DuskField>
        <TextField
          label="합류 방식"
          required
          value={draft.memberRecruit.joinNote}
          maxLength={60}
          onChange={(joinNote) => patchMember({ joinNote })}
        />
        <TextField
          label="일정 안내"
          required
          value={draft.memberRecruit.scheduleNote}
          maxLength={300}
          onChange={(scheduleNote) => patchMember({ scheduleNote })}
        />
      </EditorSection>

      <EditorSection title="회비 안내" description="부원 지원을 마친 화면에 보입니다.">
        <TextField
          label="회비"
          required
          value={draft.fee.amount}
          maxLength={50}
          onChange={(amount) => patchFee({ amount })}
        />
        <TextField
          label="입금 계좌"
          hint="은행, 계좌번호, 예금주를 모두 적습니다."
          required
          value={draft.fee.account}
          maxLength={150}
          onChange={(account) => patchFee({ account })}
        />
        <LinesField
          label="납부 안내"
          value={draft.fee.notes}
          onChange={(notes) => patchFee({ notes })}
        />
        <TextField
          label="아래 작은 안내"
          value={draft.fee.footnote ?? ''}
          maxLength={300}
          onChange={(footnote) => patchFee({ footnote: footnote || null })}
        />
        <LinesField
          label="톡방 초대 안내"
          value={draft.chatNotes}
          onChange={(chatNotes) => change({ ...draft, chatNotes })}
        />
      </EditorSection>

      <EditorSection
        title="운영진 모집 안내"
        description="운영진 지원서의 일정안내 단계에 보입니다."
      >
        <LinesField
          label="면접 안내"
          value={draft.coreInterviewNotes}
          onChange={(coreInterviewNotes) => change({ ...draft, coreInterviewNotes })}
        />
        <LinesField
          label="활동 안내"
          value={draft.coreActivityNotes}
          onChange={(coreActivityNotes) => change({ ...draft, coreActivityNotes })}
        />
      </EditorSection>

      <SaveBar
        dirty={dirty}
        saving={saving}
        message={message}
        error={error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </div>
  )
}
