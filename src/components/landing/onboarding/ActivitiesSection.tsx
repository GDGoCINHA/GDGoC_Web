'use client'

import { ArrowUpRight, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useLandingContent } from '../LandingContentProvider'
import { KeyIcon, shortcuts, type Shortcut } from './ActivityKeyboard'
import LandingDialog from './LandingDialog'
import { LandingImage } from './PhotoStrip'

const introductions = [
  '관심 있는 분야가 비슷한 부원을 찾아 함께 공부해요. 세미나에서는 현업 개발자와 선배의 경험을 들을 수 있어요.',
  '여러 역할을 맡은 팀원이 짧은 시간 안에 서비스를 구현하고 발표해요.',
  '기획부터 최종 발표까지 한 학기 동안 팀과 함께 프로젝트를 완성해요.',
  '개강총회와 MT에서 다른 학과와 학년의 동료들을 만나요.'
]

// 관리자가 활동을 추가하거나 순서를 바꿔도 전체 목록을 유지한다.
function topicFor(title: string): Shortcut | undefined {
  if (/스터디|세미나|study|seminar/i.test(title)) return 0
  if (/goat|프로젝트/i.test(title)) return 2
  if (/해커톤|대회|이벤트|행사/.test(title)) return 1
  if (/네트워킹|교류|친목|엠티|^mt$/i.test(title)) return 3
}

export default function ActivitiesSection({ onSelect }: { onSelect: (index: Shortcut) => void }) {
  const { activities } = useLandingContent()
  return (
    <section id="activities" className="home-section wrap split">
      <div>
        <h2>활동 소개</h2>
        <p className="sub">
          관심 있는 주제로 스터디를 열거나,
          <br />
          팀을 꾸려 프로젝트에 참여할 수 있어요.
        </p>
        <Link className="soft" href="/club/">
          소모임 둘러보기 <ArrowRight className="i" />
        </Link>
      </div>
      <div className="activity">
        {activities.length === 0 && <p className="sub">등록된 활동이 없습니다.</p>}
        {activities.map(({ title, body }, i) => {
          const topic = topicFor(title)
          const copy = (
            <span>
              <strong>{title}</strong>
              <span className="sub">{body}</span>
            </span>
          )
          // 직접 추가한 활동은 제목·설명을 그대로 표시하고 관련 없는 주제에 연결하지 않는다.
          if (topic === undefined)
            return (
              <div key={i} className="activity-info">
                {copy}
              </div>
            )
          return (
            <button
              key={i}
              aria-haspopup="dialog"
              className="read"
              data-topic={topic}
              onClick={() => onSelect(topic)}
            >
              <KeyIcon index={topic} seminar={/세미나|seminar/i.test(title)} />
              {copy}
              <ArrowUpRight className="i" />
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function ActivityDetail({ index, onClose }: { index: Shortcut; onClose: () => void }) {
  const { activities, hero, photoStrip, hackathonIntro, hackathons } = useLandingContent()
  const items = activities.filter((item) => topicFor(item.title) === index)
  const photo = [hero.photo, ...photoStrip, hackathonIntro.photo].find((entry) =>
    [/세미나|스터디|개강/, /aingthon|해커톤/i, /goat/i, /mt|네트워킹|교류/i][index].test(
      entry.caption + ' ' + entry.alt
    )
  )
  const project = index === 2 ? hackathons.find((item) => /goat/i.test(item.title)) : undefined
  return (
    <LandingDialog label={shortcuts[index]} onClose={onClose}>
      {photo && <LandingImage large photo={photo} />}
      <div className="sheet">
        <span className="sub">활동 소개</span>
        <h2>{shortcuts[index]}</h2>
        <p>{project?.body ?? introductions[index]}</p>
        {items.map(({ title, body }, i) => (
          <p key={i}>
            <strong>{title}</strong> {body}
          </p>
        ))}
        <Link className="pill primary" href={index === 0 ? '/club/' : '/board/events/'}>
          {index === 0 ? '소모임 보기' : '행사 게시판'} <ArrowRight className="i" />
        </Link>
      </div>
    </LandingDialog>
  )
}
