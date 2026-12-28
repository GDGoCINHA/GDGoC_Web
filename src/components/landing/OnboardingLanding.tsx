'use client'

import { useEffect, useRef } from 'react'

import AboutSection from './onboarding/AboutSection'
import ActivitiesSection from './onboarding/ActivitiesSection'
import CursorGlow from '@/components/ui/common/CursorGlow'
import EmberBackdrop from '@/components/ui/dusk/EmberBackdrop'
import FaqSection from './onboarding/FaqSection'
import HackathonsSection from './onboarding/HackathonsSection'
import HeroSection from './onboarding/HeroSection'
import { LandingContentProvider } from './LandingContentProvider'
import LandingFooter from './onboarding/LandingFooter'
import LandingHeader from './onboarding/LandingHeader'
import PhotoStrip from './onboarding/PhotoStrip'
import { useReveal } from './onboarding/useReveal'

/**
 * 온보딩(랜딩). 위에서 아래로 한 번에 읽히는 롱폼 구성이다.
 *
 * 바탕(`EmberBackdrop`)은 고정이라 스크롤해도 제자리에 남고, 콘텐츠가 그 위를 지나간다.
 * 발광만 스크롤에 아주 조금 따라 움직여 깊이를 만든다.
 */
export default function OnboardingLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  useReveal(rootRef)

  useEffect(() => {
    const glow = glowRef.current
    if (!glow) return

    const onScroll = () => {
      const shift = -Math.min(1, window.scrollY / window.innerHeight) * 6
      glow.style.transform = `translateY(${shift.toFixed(2)}vh)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      ref={rootRef}
      className="relative overflow-x-hidden bg-dusk-base font-pretendard text-dusk-ink-100"
    >
      <EmberBackdrop glowRef={glowRef} />
      <CursorGlow />

      {/* 문구·사진은 관리자가 서버에서 바꾼다. 조회 전까지는 번들 기본값이 보인다. */}
      <LandingContentProvider>
        <div className="relative z-[2]">
          <LandingHeader />
          <HeroSection />
          <AboutSection />
          <PhotoStrip />
          <ActivitiesSection />
          <HackathonsSection />
          <FaqSection />
          <LandingFooter />
        </div>
      </LandingContentProvider>
    </div>
  )
}
