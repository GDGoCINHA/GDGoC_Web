import type { Metadata } from 'next'

export const SITE_URL = 'https://gdgocinha.com'
const DEV_SITE_URL = 'https://dev.gdgocinha.com'
export const SITE_NAME = 'GDGoC INHA'
export const SITE_TITLE = 'GDGoC INHA | 인하대학교 Google 개발자 동아리'
export const SITE_DESCRIPTION =
  'GDGoC INHA는 Google이 지원하는 인하대학교 개발자 커뮤니티입니다. 세미나, 스터디, 해커톤, 팀 프로젝트로 전공에 상관없이 함께 배우고 만들어요.'

/** 개발 사이트가 운영 사이트와 같은 내용으로 검색에 나오지 않게 한다. */
export const IS_PRODUCTION =
  (process.env.NEXT_PUBLIC_APP_ENV ?? process.env.NODE_ENV) === 'production'

/**
 * 카카오톡·인스타그램 등에 링크와 함께 뜨는 그림. 그림을 바꾸면 파일 이름도 바꿔야 옛 캐시가 남지 않는다.
 *
 * 개발 사이트는 자기 주소의 그림을 쓴다. 운영 주소를 쓰면 아직 배포되지 않은 그림을 메신저가
 * "없음" 으로 저장해, 운영에 올린 뒤에도 빈 그림이 나올 수 있다.
 */
export const OG_IMAGE = {
  url: `${IS_PRODUCTION ? SITE_URL : DEV_SITE_URL}/screenshots/share-home-v2.jpg`,
  width: 1200,
  height: 630,
  alt: 'GDGoC INHA 홈페이지 첫 화면'
}

/**
 * 로그인해야 보이거나 작성·관리에 쓰는 화면. 검색 결과에서 뺀다.
 *
 * robots.txt 로 막지 않는다. 막으면 로봇이 이 표시를 읽지 못해 주소가 검색에 남을 수 있다.
 */
export const NO_INDEX: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: null }
}

interface PageSeo {
  /** 사이트 이름은 붙이지 않는다. 아래에서 붙인다. */
  title: string
  description: string
  /**
   * 슬래시로 끝나는 대표 주소. `?id=` 로 내용이 갈리는 상세 화면은 비운다 —
   * 적으면 모든 글이 한 주소로 합쳐져 검색에서 빠진다.
   */
  path?: string
  /** 첫 화면처럼 사이트 이름이 이미 든 제목이면 켠다. */
  absoluteTitle?: boolean
}

/** 검색에 나올 화면의 메타데이터. 제목·설명을 공유 카드에도 똑같이 쓴다. */
export function pageMetadata({ title, description, path, absoluteTitle }: PageSeo): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`

  return {
    // 루트의 title template 은 바로 아래 단계까지만 적용돼 안쪽 화면에서 사이트 이름이 빠진다.
    title: { absolute: shareTitle },
    description,
    alternates: { canonical: path ?? null },
    robots: { index: IS_PRODUCTION, follow: true },
    openGraph: {
      title: shareTitle,
      description,
      ...(path ? { url: path } : {}),
      siteName: SITE_NAME,
      images: [OG_IMAGE],
      type: 'website',
      locale: 'ko_KR'
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [OG_IMAGE.url]
    }
  }
}

export const HOME_METADATA = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: '/',
  absoluteTitle: true
})
