import { Fragment, type ReactNode } from 'react'

import { getTeamLabel } from '@/constant/team'
import type { RecruitFormAnswer } from '@/types/recruitForm'

/** 팀 질문의 답이 있으면 공통 답변과 나눠 제목을 붙인다. 없으면 답변만 그대로 이어 보인다. */
export function FormAnswerSections({
  answers,
  headingClassName,
  children
}: {
  answers: RecruitFormAnswer[]
  headingClassName: string
  children: (answer: RecruitFormAnswer) => ReactNode
}) {
  const hasTeamAnswers = answers.some((answer) => answer.team)

  return (
    <>
      {answers.map((answer, index) => {
        const startsSection = index === 0 || answers[index - 1].team !== answer.team
        return (
          <Fragment key={`${answer.team ?? 'COMMON'}-${answer.questionId}`}>
            {hasTeamAnswers && startsSection ? (
              <h3 className={headingClassName}>
                {answer.team ? `${getTeamLabel(answer.team)} 팀 질문` : '공통 질문'}
              </h3>
            ) : null}
            {children(answer)}
          </Fragment>
        )
      })}
    </>
  )
}
