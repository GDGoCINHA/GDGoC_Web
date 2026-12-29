'use client'

import type { AxiosInstance } from 'axios'
import { useCallback, useMemo, useState } from 'react'

import { useInterviewDates } from '@/hooks/useInterviewDates'
import { requestPresignedUpload, uploadFileToS3 } from '@/services/board/uploadClient'
import type {
  RecruitAnswers,
  RecruitAnswerValue,
  RecruitDocument,
  RecruitForm,
  RecruitQuestion
} from '@/types/recruitForm'
import { findAnswerErrors, pickAnswers, toAnswerPayload } from '@/utils/recruitForm'

/** 작성하는 사이 양식이 바뀌었을 때 서버가 주는 상태. 409 는 이미 「이미 지원함」으로 쓴다. */
export const FORM_CHANGED_STATUS = 412

export const FORM_CHANGED_MESSAGE =
  '작성하는 동안 지원서 질문이나 면접 기간이 바뀌었습니다. 쓰던 답변은 그대로 두었으니 질문을 다시 확인한 뒤 제출해 주세요.'

/** 서버 `S3KeyType`. 지원서 질문에 답으로 올리는 파일. */
const FORM_FILE_S3_KEY = 'recruitForm'

/**
 * 지원서 질문의 답변 상태. 운영진·부원 지원서와 팀 질문이 함께 쓴다.
 *
 * @param apiClient 미리보기처럼 파일을 올리지 않는 화면이면 null
 */
export function useRecruitAnswers(
  form: RecruitDocument<Pick<RecruitForm, 'questions'>>,
  apiClient: AxiosInstance | null
) {
  const [answers, setAnswers] = useState<RecruitAnswers>({})
  const [uploadingCount, setUploadingCount] = useState(0)
  const { dates: interviewDates, reload: reloadInterviewDates } = useInterviewDates()
  const { questions } = form.content

  const picked = useMemo(
    () => pickAnswers(questions, answers, interviewDates),
    [questions, answers, interviewDates]
  )
  const errors = useMemo(
    () => findAnswerErrors(questions, picked, interviewDates),
    [questions, picked, interviewDates]
  )

  const upload = useCallback(
    async (file: File) => {
      if (!apiClient) throw new Error('미리보기에서는 파일을 올릴 수 없습니다.')
      setUploadingCount((count) => count + 1)
      try {
        const { key, uploadUrl } = await requestPresignedUpload(apiClient, file, FORM_FILE_S3_KEY)
        await uploadFileToS3(uploadUrl, file)
        return { key, name: file.name }
      } finally {
        setUploadingCount((count) => count - 1)
      }
    },
    [apiClient]
  )

  return {
    /** 빠진 답이 있는 질문의 id → 안내 문구. */
    errors,
    /** 올리는 중에 제출하면 그 파일이 빠진다. */
    uploading: uploadingCount > 0,
    reloadInterviewDates,
    /** `RecruitQuestionField` 에 그대로 넘긴다. */
    fieldProps: (question: RecruitQuestion) => ({
      question,
      value: answers[question.id],
      interviewDates,
      upload: apiClient ? upload : undefined,
      onChange: (value: RecruitAnswerValue) =>
        setAnswers((prev) => ({ ...prev, [question.id]: value }))
    }),
    /** 제출 요청에 그대로 얹는 값. */
    payload: { formRevision: form.revision, answers: toAnswerPayload(picked) }
  }
}
