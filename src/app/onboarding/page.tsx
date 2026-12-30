import OnboardingLanding from '@/components/landing/OnboardingLanding'
import { HOME_METADATA } from '@/lib/seo'

/** 첫 화면과 같은 내용이다. 설치한 앱과 예전 링크가 이 주소를 쓰므로 남기고, 대표 주소는 `/` 로 둔다. */
export const metadata = HOME_METADATA

export default function OnboardingPage() {
  return <OnboardingLanding />
}
