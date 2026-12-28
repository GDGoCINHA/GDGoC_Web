'use client'

import { Fragment, useId, useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'

import { useLandingContent } from '@/components/landing/LandingContentProvider'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import { formatKoreanPeriodShort, resolveCoreSchedule } from '@/constant/recruitSchedule'
import type { Recruitment } from '@/hooks/useRecruitStatus'
import { RecruitLink, RecruitmentIndicator } from './HeroSection'
import type { LandingContact } from '@/types/landing'

/**
 * 답변 안의 연락처를 링크로 만든다. 캡처 그룹이 있는 split 은 구분자도 남기므로
 * 조각을 그대로 훑으면 된다.
 *
 * 찾을 주소가 관리자 화면에서 바뀌므로 패턴을 미리 만들어 두지 않는다. 정규식 특수문자를
 * 그대로 넣으면 엉뚱한 데가 잡히니 이스케이프한다.
 */
const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function renderAnswer(text: string, contact: LandingContact) {
  const pattern = new RegExp(`(${escapeRegExp(contact.email)}|카카오톡 오픈채팅)`)

  return text.split(pattern).map((part, index) => {
    if (part === contact.email) {
      return (
        <a key={index} href={`mailto:${part}`} className="text-ember hover:underline">
          {part}
        </a>
      )
    }
    if (part === '카카오톡 오픈채팅') {
      return (
        <SafeExternalLink
          key={index}
          href={contact.openChatUrl}
          className="text-ember hover:underline"
          fallback={part}
        >
          {part}
        </SafeExternalLink>
      )
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

function Question({ question, children }: { question: string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <div className="faq-item">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
        >
          {question} <Plus aria-hidden size={24} strokeWidth={1.8} />
        </button>
      </h3>
      <div className="answer" id={id} aria-hidden={!open} inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  )
}

export default function FaqSection({ status }: { status: Recruitment }) {
  const { faqs, contact, hero } = useLandingContent()
  const { core, member } = status
  const schedule = resolveCoreSchedule(core.period?.notice)
  return (
    <>
      {faqs.length > 0 && (
        <section className="home-section wrap split" id="faq">
          <h2>자주 묻는 질문</h2>
          <div>
            {faqs.map((faq, n) => (
              <Question key={n} question={faq.question}>
                {faq.answer.map((paragraph, i) => (
                  <p key={i}>{renderAnswer(paragraph, contact)}</p>
                ))}
              </Question>
            ))}
          </div>
        </section>
      )}
      <section className="wrap join">
        <div>
          <RecruitmentIndicator status={status} />
          <h2>{hero.ctaNote}</h2>
          <details className="period">
            <summary>모집 일정 확인</summary>
            <p>부원 · {member.label}</p>
            <p>운영진 서류 · {core.dates ?? core.label}</p>
            {core.period && (
              <>
                <p>서류 결과 · {schedule.documentResult}</p>
                <p>
                  운영진 면접 ·{' '}
                  {formatKoreanPeriodShort(schedule.interviewOpenAt, schedule.interviewCloseAt)}
                </p>
                <p>최종 발표 · {schedule.finalResult}</p>
                <p>{schedule.interviewNote}</p>
              </>
            )}
          </details>
        </div>
        <RecruitLink status={status} />
      </section>
    </>
  )
}
