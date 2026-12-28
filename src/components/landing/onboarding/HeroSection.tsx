'use client'

import type { CSSProperties } from 'react'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useLandingContent } from '../LandingContentProvider'
import type { Recruitment } from '@/hooks/useRecruitStatus'
import ActivityKeyboard, { type Shortcut } from './ActivityKeyboard'

export function RecruitmentIndicator({ status }: { status: Recruitment }) {
  const { semesterLabel } = useLandingContent()
  const { active, label } = status
  return (
    <div className="indicator" data-active={active}>
      {semesterLabel && (
        <>
          <i>{semesterLabel}</i>
          <em />
        </>
      )}
      {label}
    </div>
  )
}
export function RecruitLink({ status }: { status: Recruitment }) {
  const { active } = status
  return (
    <Link className="pill primary" href="/recruit/">
      {active ? '지원하기' : '모집 안내'}
      <ArrowUpRight className="i" />
    </Link>
  )
}
// 글자가 나타나기 전부터 공간을 확보해 버튼과 키보드 위치를 유지한다.
function letters(word: string, start: number) {
  return Array.from(word, (letter, i) => (
    <span key={i} style={{ '--step': start + i } as CSSProperties}>
      {letter}
    </span>
  ))
}

export default function HeroSection({
  status,
  onSelect
}: {
  status: Recruitment
  onSelect: (index: Shortcut) => void
}) {
  const { hero } = useLandingContent()
  return (
    <section id="intro">
      <div className="hero wrap">
        <div className="copy">
          <RecruitmentIndicator status={status} />
          <h1 aria-label="GDGoC INHA">
            <span className="typed brand-text" aria-hidden>
              {letters('GDGoC', 0)}
            </span>{' '}
            <br />
            <span className="typed" aria-hidden>
              {letters('INHA', 5)}
            </span>
            <b aria-hidden />
          </h1>
          <p className="lead">
            {hero.titleLead}{' '}
            <span className="lead-name">
              <strong>{hero.titleAccent}</strong>
              {hero.titleTail}
            </span>
            <br />
            {hero.description}
          </p>
          <div className="actions">
            <RecruitLink status={status} />
            <a className="soft" href="#archive">
              활동 둘러보기 <ArrowDown className="i" />
            </a>
          </div>
        </div>
        <ActivityKeyboard onSelect={onSelect} />
      </div>
    </section>
  )
}
