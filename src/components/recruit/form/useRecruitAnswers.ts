'use client'

import { useMemo, useState } from 'react'

import type {
  RecruitAnswers,
  RecruitAnswerValue,
  RecruitDocument,
  RecruitForm
} from '@/types/recruitForm'
import { findAnswerErrors, pickAnswers } from '@/utils/recruitForm'

/** 작성하는 사이 양식이 바뀌었을 때 서버가 주는 상태. 409 는 이미 「이미 지원함」으로 쓴다. */
export const FORM_CHANGED_STATUS = 412

export const FORM_CHANGED_MESSAGE =
  '작성하는 동안 지원서 질문이 바뀌었습니다. 쓰던 답변은 그대로 두었으니 질문을 다시 확인한 뒤 제출해 주세요.'

/** 지원서 질문의 답변 상태. 운영진·부원 지원서가 함께 쓴다. */
export function useRecruitAnswers(form: RecruitDocument<RecruitForm>) {
  const [answers, setAnswers] = useState<RecruitAnswers>({})
  const { questions } = form.content

  const picked = useMemo(() => pickAnswers(questions, answers), [questions, answers])
  const errors = useMemo(() => findAnswerErrors(questions, picked), [questions, picked])

  return {
    answers,
    /** 빠진 답이 있는 질문의 id → 안내 문구. */
    errors,
    setAnswer: (questionId: string, value: RecruitAnswerValue) =>
      setAnswers((prev) => ({ ...prev, [questionId]: value })),
    /** 제출 요청에 그대로 얹는 값. */
    payload: { formRevision: form.revision, answers: picked }
  }
}
