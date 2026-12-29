'use client'

import { type ReactNode, useState } from 'react'

import { moveItem } from '@/components/admin/landing/ListRow'
import { EditorSection, SaveBar } from '@/components/admin/recruit/fields'
import { QuestionCard } from '@/components/admin/recruit/QuestionCard'
import {
  createQuestion,
  duplicateQuestion,
  findQuestionProblem
} from '@/components/admin/recruit/questionDraft'
import type { useDocumentDraft } from '@/components/admin/recruit/useDocumentDraft'
import { RecruitQuestionField } from '@/components/recruit/form/RecruitQuestionField'
import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import { useInterviewDates } from '@/hooks/useInterviewDates'
import type { RecruitAnswers, RecruitQuestion, RecruitQuestionType } from '@/types/recruitForm'

/** 지원자에게 보일 모양 그대로 그린다. 답은 어디에도 저장하지 않는다. */
export function QuestionPreview({ questions }: { questions: RecruitQuestion[] }) {
  const [answers, setAnswers] = useState<RecruitAnswers>({})
  const { dates } = useInterviewDates()

  if (questions.length === 0) {
    return <p className="text-[15px] text-dusk-ink-800">질문이 없습니다.</p>
  }
  return (
    <div className="flex flex-col gap-5">
      {questions.map((question) => (
        <RecruitQuestionField
          key={question.id}
          question={{ ...question, label: question.label || '(질문 없음)' }}
          value={answers[question.id]}
          interviewDates={dates}
          onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
        />
      ))}
    </div>
  )
}

/**
 * 질문이 든 문서를 고치고 저장한다. 공통 지원서와 팀 질문이 함께 쓴다.
 *
 * 질문 말고 함께 고칠 것이 있으면 `before`·`after` 로 넣는다.
 */
export function QuestionFormEditor<T extends { questions: RecruitQuestion[] }>({
  document,
  questionTypes,
  maxQuestions,
  clean,
  before,
  after,
  previewFooter
}: {
  document: ReturnType<typeof useDocumentDraft<T>>
  questionTypes: RecruitQuestionType[]
  maxQuestions: number
  /** 저장하기 전에 빈 줄과 빈 선택지를 지운다. */
  clean: (draft: T) => T
  before?: (draft: T, patch: (next: Partial<T>) => void) => ReactNode
  after?: (draft: T, patch: (next: Partial<T>) => void) => ReactNode
  previewFooter?: (draft: T) => ReactNode
}) {
  const { draft, dirty, saving, message, error, load, change, save } = document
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

  const { questions } = draft
  const patch = (next: Partial<T>) => {
    setProblem(null)
    change({ ...draft, ...next })
  }
  const setQuestions = (next: RecruitQuestion[]) => {
    setProblem(null)
    change({ ...draft, questions: next })
  }

  const handleSave = () => {
    const cleaned = clean(draft)
    const found = findQuestionProblem(cleaned.questions)
    if (found) {
      setProblem(found.message)
      setPreviewing(false)
      window.document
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
    const { label } = questions[index]
    if (label && !window.confirm(`「${label}」 질문을 지울까요? 이미 받은 답변은 남습니다.`)) return
    setQuestions(questions.filter((_, at) => at !== index))
  }

  return (
    <div className="flex flex-col gap-7">
      {previewing ? (
        <EditorSection title="미리보기" description="저장하지 않은 변경까지 보입니다.">
          <QuestionPreview questions={questions} />
          {previewFooter?.(draft)}
        </EditorSection>
      ) : (
        <>
          {before?.(draft, patch)}

          <div className="flex flex-col gap-4">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
              질문 <span className="text-sm text-dusk-ink-700">{questions.length}개</span>
            </h2>
            {questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                questionTypes={questionTypes}
                question={question}
                index={index}
                total={questions.length}
                onChange={(next) =>
                  setQuestions(questions.map((item, at) => (at === index ? next : item)))
                }
                onMove={(from, to) => setQuestions(moveItem(questions, from, to))}
                onDuplicate={() =>
                  setQuestions([
                    ...questions.slice(0, index + 1),
                    duplicateQuestion(question),
                    ...questions.slice(index + 1)
                  ])
                }
                onRemove={() => removeQuestion(index)}
              />
            ))}
            <button
              type="button"
              disabled={questions.length >= maxQuestions}
              onClick={() => setQuestions([...questions, createQuestion()])}
              className="rounded-[14px] border border-dashed border-[rgba(240,234,228,0.28)] px-5 py-4 text-[15px] text-dusk-ink-300 transition-colors hover:border-ember hover:text-ember disabled:opacity-40"
            >
              + 질문 추가
            </button>
          </div>

          {after?.(draft, patch)}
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
