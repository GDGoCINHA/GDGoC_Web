'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useLandingContent } from '../LandingContentProvider'
import { LANDING_BADGE_CLASS, type LandingPhoto } from '@/types/landing'
import { activityRecords, type ActivityRecord } from '../archive'

export function LandingImage({ photo, large = false }: { photo: LandingPhoto; large?: boolean }) {
  if (!photo.src || !(photo.src.startsWith('/images/') || photo.src.startsWith('https://')))
    return <span role="img" aria-label="사진을 확인하세요" />
  return (
    <Image
      className={large ? 'cover' : undefined}
      src={photo.src}
      alt={photo.alt}
      width={1100}
      height={620}
      style={{ objectPosition: `50% ${photo.focusY}%` }}
    />
  )
}

const AUTOPLAY_MS = 4000
const SLIDE_MS = 500

function PhotoCarousel({ records }: { records: (ActivityRecord & { photo: LandingPhoto })[] }) {
  const count = records.length
  const [position, setPosition] = useState(0)
  const [moving, setMoving] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [touching, setTouching] = useState(false)
  const [hidden, setHidden] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const index = (position + count) % count
  const slides = [records[count - 1], ...records, records[0], records[1]]

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPlaying(!media.matches)
    const visibility = () => setHidden(document.hidden)
    sync()
    visibility()
    media.addEventListener('change', sync)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      media.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  function move(direction: number) {
    if (moving) return
    setPosition((p) => p + direction)
    setMoving(true)
  }

  // 양 끝에 한 번 더 그린 사진으로 이동한 뒤 원래 위치로 돌아간다.
  useEffect(() => {
    if (!moving) return
    const id = window.setTimeout(
      () => {
        setMoving(false)
        setPosition(index)
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SLIDE_MS + 40
    )
    return () => window.clearTimeout(id)
  }, [index, moving])

  useEffect(() => {
    if (!playing || hovered || hidden || touching || moving) return
    const id = window.setTimeout(
      () => {
        setPosition((p) => p + 1)
        setMoving(true)
      },
      AUTOPLAY_MS - SLIDE_MS - 40
    )
    return () => window.clearTimeout(id)
  }, [playing, hovered, hidden, touching, moving])

  return (
    <section
      className="home-section wrap"
      id="archive"
      aria-label="활동 기록"
      aria-roledescription="캐러셀"
    >
      <div className="headrow" id="hackathons">
        <h2>활동 기록</h2>
        <div className="railnav">
          <span className="counter" aria-live={playing ? 'off' : 'polite'}>
            <strong>{index + 1}</strong> / {count}
          </span>
          <button aria-label="이전 사진" className="round" onClick={() => move(-1)}>
            <ArrowLeft className="i" />
          </button>
          <button
            aria-label={playing ? '자동 재생 일시정지' : '자동 재생 시작'}
            className="round"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button aria-label="다음 사진" className="round" onClick={() => move(1)}>
            <ArrowRight className="i" />
          </button>
        </div>
      </div>
      <div
        id="rail"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovered(true)
        }}
        onPointerLeave={() => setHovered(false)}
        onTouchStart={(e) => {
          setTouching(true)
          const point = e.touches[0]
          touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
        }}
        onTouchCancel={() => {
          setTouching(false)
          touch.current = null
        }}
        onTouchEnd={(e) => {
          setTouching(false)
          const start = touch.current
          touch.current = null
          if (!start) return
          const dx = e.changedTouches[0].clientX - start.x
          const dy = e.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > Math.max(36, Math.abs(dy))) move(dx < 0 ? 1 : -1)
        }}
      >
        <div
          className="photo-track"
          data-moving={moving}
          style={{ '--offset': -(position + 1) } as CSSProperties}
        >
          {slides.map(({ photo, event, title, subtitle }, i) => (
            <article className="story" key={i} aria-hidden={i === 0 || i > count}>
              <span className="frame">
                <LandingImage photo={photo} />
              </span>
              <strong>{title}</strong>
              {event && (
                <div className="story-meta">
                  <time>{event.year}</time>
                  <span className={LANDING_BADGE_CLASS[event.badgeTone]}>{event.badge}</span>
                  {subtitle}
                </div>
              )}
              {event && <p className="sub">{event.body}</p>}
            </article>
          ))}
        </div>
      </div>
      <Link className="soft archive-link" href="/archive/">
        전체 기록 보기 <ArrowRight className="i" />
      </Link>
    </section>
  )
}

export default function PhotoStrip() {
  const records = activityRecords(useLandingContent()).filter(
    (r): r is ActivityRecord & { photo: LandingPhoto } => Boolean(r.photo)
  )
  return <PhotoCarousel key={records.length} records={records} />
}
