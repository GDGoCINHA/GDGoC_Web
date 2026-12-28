'use client'

import { useState } from 'react'
import { useLandingContent } from '../LandingContentProvider'
import { LANDING_BADGE_CLASS } from '@/types/landing'
import { activityRecords } from '../archive'
import { LandingImage } from './PhotoStrip'

export default function HackathonsSection() {
  const content = useLandingContent()
  const records = activityRecords(content)
  const [year, setYear] = useState('')
  const [type, setType] = useState('')
  const years = [...new Set(records.map((r) => r.event?.year ?? '연도 미지정'))].sort((a, b) =>
    a === '연도 미지정' ? 1 : b === '연도 미지정' ? -1 : b.localeCompare(a, 'ko', { numeric: true })
  )
  const types = [...new Set(records.map((r) => r.event?.badge ?? '활동 사진'))]
  const visible = records.filter(
    ({ event }) =>
      (!year || year === (event?.year ?? '연도 미지정')) &&
      (!type || type === (event?.badge ?? '활동 사진'))
  )
  return (
    <main id="archive" className="wrap record-index">
      <h1>활동 기록</h1>
      <div className="record-tools">
        <div className="chips" role="group" aria-label="활동 유형">
          {['', ...types].map((value) => (
            <button key={value} aria-pressed={type === value} onClick={() => setType(value)}>
              {value || '전체'}
            </button>
          ))}
        </div>
        <select aria-label="활동 연도" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">전체 연도</option>
          {years.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </div>
      <p className="sub" role="status">
        {visible.length ? '기록 ' + visible.length + '개' : '해당 조건의 활동 기록이 없습니다.'}
      </p>
      <div className="records">
        {visible.map(({ event, title, photo, subtitle }, i) => (
          <article key={i}>
            {photo && (
              <span className="frame">
                <LandingImage photo={photo} />
              </span>
            )}
            <div>
              <div className="story-meta">
                {event ? (
                  <>
                    <time>{event.year}</time>
                    <span className={LANDING_BADGE_CLASS[event.badgeTone]}>{event.badge}</span>
                  </>
                ) : (
                  '활동 사진'
                )}
              </div>
              <h2>{title}</h2>
              {subtitle && <p className="sub">{subtitle}</p>}
              {event && <p>{event.body}</p>}
            </div>
          </article>
        ))}
      </div>
      <aside className="record-note">
        <h3>{content.hackathonIntro.heading}</h3>
        <p className="sub">{content.hackathonIntro.body}</p>
      </aside>
    </main>
  )
}
