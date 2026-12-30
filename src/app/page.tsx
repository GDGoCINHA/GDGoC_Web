import OnboardingLanding from '@/components/landing/OnboardingLanding'
import { LANDING_CONTACT } from '@/constant/landingContent'
import { HOME_METADATA, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo'

export const metadata = HOME_METADATA

/** 검색 엔진이 사이트 이름과 로고, 공식 계정을 알아보게 한다. */
const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: [
        'Google Developer Groups on Campus Inha University',
        '인하대학교 GDGoC',
        'GDG on Campus INHA'
      ],
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icons/app/icon-512.png`,
      description: SITE_DESCRIPTION,
      email: LANDING_CONTACT.email,
      sameAs: ['https://www.instagram.com/gdgoc.inha/']
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: 'ko-KR',
      publisher: { '@id': `${SITE_URL}/#organization` }
    }
  ]
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <OnboardingLanding />
    </>
  )
}
