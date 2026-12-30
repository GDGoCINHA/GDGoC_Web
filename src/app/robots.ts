import type { MetadataRoute } from 'next'

import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-static'

/** 학습용 수집만 막는다. 검색 로봇은 아니라서 검색 노출에는 영향이 없다. */
const TRAINING_CRAWLERS = ['GPTBot', 'CCBot', 'Google-Extended', 'anthropic-ai']

/**
 * 검색에서 뺄 화면은 여기가 아니라 `NO_INDEX`(`src/lib/seo.ts`)로 표시한다.
 * `/_next/` 를 막지 않는다. 막으면 검색 로봇이 스크립트를 못 받아 빈 화면으로 본다.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: TRAINING_CRAWLERS, disallow: '/' }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  }
}
