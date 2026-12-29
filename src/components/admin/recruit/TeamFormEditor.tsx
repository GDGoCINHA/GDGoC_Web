'use client'

import type { AxiosInstance } from 'axios'
import { useCallback } from 'react'

import { EditorSection } from '@/components/admin/recruit/fields'
import { cleanQuestions, TEAM_QUESTION_TYPES } from '@/components/admin/recruit/questionDraft'
import { QuestionFormEditor, QuestionPreview } from '@/components/admin/recruit/QuestionFormEditor'
import { useDocumentDraft } from '@/components/admin/recruit/useDocumentDraft'
import { getTeamLabel, type TeamValue } from '@/constant/team'
import { fetchRecruitTeamForm, saveRecruitTeamForm } from '@/services/recruit/recruitFormClient'
import type { RecruitDocument, RecruitTeamForm } from '@/types/recruitForm'

const MAX_TEAM_QUESTIONS = 20

const cleanTeamForm = (form: RecruitTeamForm): RecruitTeamForm => ({
  questions: cleanQuestions(form.questions)
})

/** 한 팀을 희망한 지원자에게만 묻는 질문. 다른 팀의 LEAD 에게는 내용만 보인다. */
export function TeamFormEditor({
  team,
  canEdit,
  apiClient
}: {
  team: TeamValue
  canEdit: boolean
  apiClient: AxiosInstance
}) {
  const receive = useCallback(() => fetchRecruitTeamForm(team), [team])
  const send = useCallback(
    (document: RecruitDocument<RecruitTeamForm>) => saveRecruitTeamForm(apiClient, team, document),
    [apiClient, team]
  )
  const document = useDocumentDraft(receive, send)
  const teamLabel = getTeamLabel(team)

  if (!canEdit && document.draft) {
    return (
      <EditorSection
        title={`${teamLabel} 팀 질문`}
        description={`${teamLabel} 팀 리드와 오거나이저 이상만 수정할 수 있습니다.`}
      >
        <QuestionPreview questions={document.draft.questions} />
      </EditorSection>
    )
  }

  return (
    <QuestionFormEditor
      document={document}
      questionTypes={TEAM_QUESTION_TYPES}
      maxQuestions={MAX_TEAM_QUESTIONS}
      clean={cleanTeamForm}
      before={() => (
        <EditorSection
          title={`${teamLabel} 팀 질문`}
          description={`희망 팀이 ${teamLabel}인 지원자에게만 공통 질문 뒤에 이어서 묻습니다. 비워 두면 공통 질문만 묻습니다.`}
        >
          {null}
        </EditorSection>
      )}
    />
  )
}
