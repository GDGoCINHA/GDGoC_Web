'use client'

import type { AxiosInstance } from 'axios'
import { useCallback } from 'react'

import { ListRow, moveItem } from '@/components/admin/landing/ListRow'
import { EditorSection, LinesField, TextField } from '@/components/admin/recruit/fields'
import { cleanForm, FORM_QUESTION_TYPES } from '@/components/admin/recruit/questionDraft'
import { QuestionFormEditor } from '@/components/admin/recruit/QuestionFormEditor'
import { useDocumentDraft } from '@/components/admin/recruit/useDocumentDraft'
import { PrivacyPolicyNotice } from '@/components/ui/common/PrivacyPolicyNotice'
import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import { fetchRecruitForm, saveRecruitForm } from '@/services/recruit/recruitFormClient'
import type { RecruitType } from '@/types/landing.admin'
import type { RecruitDocument, RecruitForm, RecruitPrivacyRow } from '@/types/recruitForm'

/** 다른 기능이 값을 읽는 칸이라 고칠 수 없다. */
const FIXED_FIELDS: Record<RecruitType, string> = {
  CORE: '이름, 학번, 이메일, 주전공, 전화번호, 희망 팀, 파일 첨부',
  MEMBER: '이름, 학번, 이메일, 주전공, 전화번호, 성별, 생년월일, 재학 상태, 군휴학 증빙'
}

const EMPTY_PRIVACY_ROW: RecruitPrivacyRow = {
  category: '',
  purposes: [],
  fields: '',
  retention: ''
}

const MAX_QUESTIONS = 30
const MAX_PRIVACY_ROWS = 5

type SectionProps = {
  draft: RecruitForm
  patch: (next: Partial<RecruitForm>) => void
}

function IntroSection({ recruitType, draft, patch }: SectionProps & { recruitType: RecruitType }) {
  return (
    <EditorSection
      title="기본 정보 단계"
      description={`수정할 수 없는 고정 항목: ${FIXED_FIELDS[recruitType]}`}
    >
      <LinesField
        label="첫 단계 안내"
        value={draft.introNotes}
        onChange={(introNotes) => patch({ introNotes })}
      />
      {recruitType === 'CORE' ? (
        <TextField
          label="파일 첨부 안내"
          hint="파일 첨부칸 위에 보입니다. 비우면 보이지 않습니다."
          value={draft.attachmentNote ?? ''}
          maxLength={300}
          onChange={(attachmentNote) => patch({ attachmentNote: attachmentNote || null })}
        />
      ) : null}
    </EditorSection>
  )
}

function PrivacySection({ draft, patch }: SectionProps) {
  const patchPrivacy = (index: number, next: Partial<RecruitPrivacyRow>) =>
    patch({
      privacy: draft.privacy.map((row, at) => (at === index ? { ...row, ...next } : row))
    })

  return (
    <EditorSection
      title="개인정보 수집 안내"
      description="약관동의 단계에 보입니다. 질문으로 새 개인정보를 받으면 수집 항목도 함께 고쳐 주세요."
    >
      {draft.privacy.map((row, index) => (
        <ListRow
          key={index}
          index={index}
          total={draft.privacy.length}
          onMove={(from, to) => patch({ privacy: moveItem(draft.privacy, from, to) })}
          onRemove={(at) =>
            patch({ privacy: draft.privacy.filter((_, rowIndex) => rowIndex !== at) })
          }
        >
          <TextField
            label="구분"
            required
            value={row.category}
            maxLength={100}
            onChange={(category) => patchPrivacy(index, { category })}
          />
          <LinesField
            label="처리 목적"
            hint="한 줄에 하나씩 적습니다."
            required
            value={row.purposes}
            onChange={(purposes) => patchPrivacy(index, { purposes })}
          />
          <TextField
            label="수집 항목"
            required
            value={row.fields}
            maxLength={500}
            onChange={(fields) => patchPrivacy(index, { fields })}
          />
          <TextField
            label="보유 기간"
            required
            value={row.retention}
            maxLength={200}
            onChange={(retention) => patchPrivacy(index, { retention })}
          />
        </ListRow>
      ))}
      <button
        type="button"
        disabled={draft.privacy.length >= MAX_PRIVACY_ROWS}
        onClick={() => patch({ privacy: [...draft.privacy, EMPTY_PRIVACY_ROW] })}
        className={`${DUSK_GHOST_BUTTON} self-start`}
      >
        + 안내 추가
      </button>
    </EditorSection>
  )
}

/** 지원서 질문과 안내를 고친다. 지원 화면의 단계와 모양은 그대로다. */
export function FormEditor({
  recruitType,
  apiClient
}: {
  recruitType: RecruitType
  apiClient: AxiosInstance
}) {
  const receive = useCallback(() => fetchRecruitForm(recruitType), [recruitType])
  const send = useCallback(
    (document: RecruitDocument<RecruitForm>) => saveRecruitForm(apiClient, recruitType, document),
    [apiClient, recruitType]
  )
  const document = useDocumentDraft(receive, send)

  return (
    <QuestionFormEditor
      document={document}
      questionTypes={FORM_QUESTION_TYPES[recruitType]}
      maxQuestions={MAX_QUESTIONS}
      clean={cleanForm}
      before={(draft, patch) => (
        <IntroSection recruitType={recruitType} draft={draft} patch={patch} />
      )}
      after={(draft, patch) => <PrivacySection draft={draft} patch={patch} />}
      previewFooter={(draft) => (
        <PrivacyPolicyNotice rows={draft.privacy} title="약관동의 단계" compact />
      )}
    />
  )
}
