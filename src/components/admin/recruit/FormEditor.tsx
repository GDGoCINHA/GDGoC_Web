'use client'

import type { AxiosInstance } from 'axios'
import { useCallback, useState } from 'react'

import { ListRow, moveItem } from '@/components/admin/landing/ListRow'
import { EditorSection, LinesField, SaveBar, TextField } from '@/components/admin/recruit/fields'
import { QuestionCard } from '@/components/admin/recruit/QuestionCard'
import {
  cleanForm,
  createQuestion,
  duplicateQuestion,
  findQuestionProblem
} from '@/components/admin/recruit/questionDraft'
import { useDocumentDraft } from '@/components/admin/recruit/useDocumentDraft'
import { RecruitQuestionField } from '@/components/recruit/form/RecruitQuestionField'
import { PrivacyPolicyNotice } from '@/components/ui/common/PrivacyPolicyNotice'
import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import { useInterviewDates } from '@/hooks/useInterviewDates'
import { RECRUIT_FORM_PATH, saveRecruitForm } from '@/services/recruit/recruitFormClient'
import type { RecruitType } from '@/types/landing.admin'
import type {
  RecruitAnswers,
  RecruitDocument,
  RecruitForm,
  RecruitPrivacyRow,
  RecruitQuestion
} from '@/types/recruitForm'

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

/** 저장하기 전에 지원자에게 보일 모양을 확인한다. 답은 어디에도 저장하지 않는다. */
function FormPreview({ form }: { form: RecruitForm }) {
  const [answers, setAnswers] = useState<RecruitAnswers>({})
  const { dates } = useInterviewDates()

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-5">
        {form.questions.map((question) => (
          <RecruitQuestionField
            key={question.id}
            question={{ ...question, label: question.label || '(질문 없음)' }}
            value={answers[question.id]}
            interviewDates={dates}
            onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
          />
        ))}
      </div>
      <PrivacyPolicyNotice rows={form.privacy} title="약관동의 단계" compact />
    </div>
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
  const send = useCallback(
    (document: RecruitDocument<RecruitForm>) => saveRecruitForm(apiClient, recruitType, document),
    [apiClient, recruitType]
  )
  const { draft, dirty, saving, message, error, load, change, save } = useDocumentDraft(
    RECRUIT_FORM_PATH[recruitType],
    send
  )
  const [previewing, setPreviewing] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  if (!draft) {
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

  const patch = (next: Partial<RecruitForm>) => {
    setProblem(null)
    change({ ...draft, ...next })
  }
  const setQuestions = (questions: RecruitQuestion[]) => patch({ questions })
  const patchPrivacy = (index: number, next: Partial<RecruitPrivacyRow>) =>
    patch({
      privacy: draft.privacy.map((row, at) => (at === index ? { ...row, ...next } : row))
    })

  const handleSave = () => {
    const cleaned = cleanForm(draft)
    const found = findQuestionProblem(cleaned.questions)
    if (found) {
      setProblem(found.message)
      setPreviewing(false)
      document
        .getElementById(`question-${found.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (
      window.confirm(
        '저장하면 지원 화면에 바로 반영됩니다.\n\n지금 지원서를 쓰고 있는 사람은 제출할 때 바뀐 질문을 다시 확인해야 합니다. 이미 제출된 지원서는 바뀌지 않습니다. 계속할까요?'
      )
    ) {
      void save(cleaned)
    }
  }

  const handleReset = () => {
    if (dirty && !window.confirm('저장하지 않은 변경을 버리고 저장본을 다시 불러올까요?')) return
    setProblem(null)
    void load()
  }

  const removeQuestion = (index: number) => {
    const { label } = draft.questions[index]
    if (label && !window.confirm(`「${label}」 질문을 지울까요? 이미 받은 답변은 남습니다.`)) return
    setQuestions(draft.questions.filter((_, at) => at !== index))
  }

  return (
    <div className="flex flex-col gap-7">
      {previewing ? (
        <EditorSection title="미리보기" description="저장하지 않은 변경까지 보입니다.">
          <FormPreview form={draft} />
        </EditorSection>
      ) : (
        <>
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

          <div className="flex flex-col gap-4">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
              질문 <span className="text-sm text-dusk-ink-700">{draft.questions.length}개</span>
            </h2>
            {draft.questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                recruitType={recruitType}
                question={question}
                index={index}
                total={draft.questions.length}
                onChange={(next) =>
                  setQuestions(draft.questions.map((item, at) => (at === index ? next : item)))
                }
                onMove={(from, to) => setQuestions(moveItem(draft.questions, from, to))}
                onDuplicate={() =>
                  setQuestions([
                    ...draft.questions.slice(0, index + 1),
                    duplicateQuestion(question),
                    ...draft.questions.slice(index + 1)
                  ])
                }
                onRemove={() => removeQuestion(index)}
              />
            ))}
            <button
              type="button"
              disabled={draft.questions.length >= MAX_QUESTIONS}
              onClick={() => setQuestions([...draft.questions, createQuestion()])}
              className="rounded-[14px] border border-dashed border-[rgba(240,234,228,0.28)] px-5 py-4 text-[15px] text-dusk-ink-300 transition-colors hover:border-ember hover:text-ember disabled:opacity-40"
            >
              + 질문 추가
            </button>
          </div>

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
        </>
      )}

      <SaveBar
        dirty={dirty}
        saving={saving}
        message={message}
        error={problem ?? error}
        onSave={handleSave}
        onReset={handleReset}
      >
        <button
          type="button"
          onClick={() => setPreviewing((current) => !current)}
          className={DUSK_GHOST_BUTTON}
        >
          {previewing ? '편집으로' : '미리보기'}
        </button>
      </SaveBar>
    </div>
  )
}
