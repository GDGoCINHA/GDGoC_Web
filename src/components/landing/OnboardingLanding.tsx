'use client'

import { useRecruitStatus } from '@/hooks/useRecruitStatus'
import { useState } from 'react'
import { LandingContentProvider } from './LandingContentProvider'
import LandingHeader from './onboarding/LandingHeader'
import HeroSection from './onboarding/HeroSection'
import AboutSection from './onboarding/AboutSection'
import PhotoStrip from './onboarding/PhotoStrip'
import ActivitiesSection, { ActivityDetail } from './onboarding/ActivitiesSection'
import BoardSection from './onboarding/BoardSection'
import FaqSection from './onboarding/FaqSection'
import LandingFooter from './onboarding/LandingFooter'
import type { Shortcut } from './onboarding/ActivityKeyboard'
import './landing.css'

export function LandingPage({ preview = false }: { preview?: boolean }) {
  const status = useRecruitStatus()
  const [selected, select] = useState<Shortcut | null>(null)
  return (
    <div className="gdg-home" id="top">
      <LandingHeader preview={preview} />
      <main>
        <HeroSection status={status} onSelect={select} />
        <AboutSection />
        <PhotoStrip />
        <ActivitiesSection onSelect={select} />
        {!preview && <BoardSection />}
        <FaqSection status={status} />
      </main>
      <LandingFooter />
      {selected !== null && <ActivityDetail index={selected} onClose={() => select(null)} />}
    </div>
  )
}
export default function OnboardingLanding() {
  return (
    <LandingContentProvider>
      <LandingPage />
    </LandingContentProvider>
  )
}
