import { LandingContentProvider } from '@/components/landing/LandingContentProvider'
import HackathonsSection from '@/components/landing/onboarding/HackathonsSection'
import LandingHeader from '@/components/landing/onboarding/LandingHeader'
import LandingFooter from '@/components/landing/onboarding/LandingFooter'
import '@/components/landing/landing.css'

export const metadata = { title: '활동 기록 | GDGoC INHA' }

export default function Archive() {
  return (
    <LandingContentProvider>
      <div className="gdg-home" id="top">
        <LandingHeader preview={false} archive />
        <HackathonsSection />
        <LandingFooter />
      </div>
    </LandingContentProvider>
  )
}
