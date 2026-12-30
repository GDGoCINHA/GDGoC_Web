import type { MetadataRoute } from 'next'

import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-static'

/** 로그인 없이 볼 수 있는 화면만 싣는다. `trailingSlash` 때문에 주소는 슬래시로 끝나야 한다. */
const PUBLIC_PATHS = [
  '/',
  '/recruit/',
  '/recruit/member/',
  '/recruit/core/',
  '/club/',
  '/board/events/'
]

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }))
}
