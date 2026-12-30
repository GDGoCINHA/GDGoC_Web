import * as React from 'react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import localFont from 'next/font/local'
import { NextUIProvider } from '@nextui-org/react'
import DevHeader from '@/components/ui/common/DevHeader'
import { ToastViewport } from '@/components/ui/feedback/ToastViewport'

// components
import Loading from '@/app/loading'
import { AuthProvider } from '@/context/AuthProvider'
import {
  IS_PRODUCTION,
  pageMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL
} from '@/lib/seo'

// css
import '@/styles/globals.css'

const pretendard = localFont({
  src: '../../public/fonts/pretendard/PretendardVariable.woff2',
  display: 'swap',
  variable: '--font-local-pretendard',
  preload: true,
  weight: '100 900',
  style: 'normal',
  fallback: ['system-ui', 'arial']
})

/**
 * 아래 폰트는 로고와 이벤트 페이지에서만 쓴다. 루트 레이아웃에서 preload 하면 모든 페이지가
 * 약 2.9MB 를 먼저 받느라 본문 폰트와 이미지가 밀린다. 꺼 두면 쓰는 페이지에서만 받는다.
 */
const googleSansFlex = localFont({
  src: '../../public/fonts/google-sans-flex/google-sans-flex.woff2',
  display: 'swap',
  variable: '--font-local-google-sans-flex',
  preload: false,
  weight: '100 1000',
  style: 'normal',
  fallback: ['Pretendard', 'sans-serif']
})

const ocra = localFont({
  src: '../../public/fonts/OCRAExtended.woff2',
  display: 'swap',
  variable: '--font-local-ocra',
  preload: false,
  weight: '400',
  style: 'normal',
  fallback: ['monospace']
})

const stardust = localFont({
  src: '../../public/fonts/stardust/Stardust.woff2',
  display: 'swap',
  variable: '--font-local-stardust',
  preload: false,
  weight: '400',
  style: 'normal',
  fallback: ['Pretendard', 'sans-serif']
})

const dunggeunmo = localFont({
  src: '../../public/fonts/dunggeunmo/DungGeunMo.woff2',
  display: 'swap',
  variable: '--font-local-dunggeunmo',
  preload: false,
  weight: '400',
  style: 'normal',
  fallback: ['Pretendard', 'sans-serif']
})

/**
 * maximumScale 을 두지 않는다. userScalable: true 와 함께 쓰면 "확대를 허용하되
 * 확대 배율은 1배까지"라는 모순이 되고, 브라우저마다 다르게 해석한다. 확대를 실제로
 * 막으면 접근성 문제이기도 하다.
 *
 * 탭 지연이 걱정되는 요소는 각자 touch-manipulation 을 쓴다 — 페이지 전체의 확대를
 * 막는 방식으로 해결하지 않는다.
 */
export const viewport = {
  width: 'device-width',
  initialScale: 1.0,
  minimumScale: 1.0,
  userScalable: true,
  themeColor: '#1b1622',
  colorScheme: 'light dark'
}

/**
 * 모든 화면의 기본값. 대표 주소(canonical)는 여기 두지 않는다 — 따로 정하지 않은 화면이
 * 전부 첫 화면의 복사본으로 처리돼 검색에서 빠진다. 화면마다 `pageMetadata` 로 정한다.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, absoluteTitle: true }),
  title: {
    template: `%s | ${SITE_NAME}`,
    default: SITE_TITLE
  },
  // 404 는 Next 가 noindex 를 직접 넣는다. 운영에서는 비워 둬야 서로 어긋나지 않는다.
  robots: IS_PRODUCTION ? null : { index: false, follow: true },
  manifest: '/manifest.json',
  applicationName: SITE_NAME,
  keywords: [
    'GDGoC INHA',
    'GDGoC',
    'GDG on Campus',
    'Google Developer Groups on Campus',
    '인하대학교',
    '인하대 동아리',
    '인하대 개발 동아리',
    '구글 개발자 동아리',
    '해커톤'
  ],
  authors: [{ name: 'GDGoC INHA Tech Team' }],
  creator: 'GDGoC INHA Tech Team',
  publisher: SITE_NAME,
  formatDetection: {
    telephone: true,
    date: true,
    address: true,
    email: true,
    url: true
  },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
    apple: [{ url: '/icons/app/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico']
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black',
    title: SITE_NAME
  }
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${ocra.variable} ${googleSansFlex.variable} ${stardust.variable} ${dunggeunmo.variable} dark`}
      style={{ colorScheme: 'dark' }}
      suppressHydrationWarning
    >
      <body
        className={`${pretendard.className} antialiased`}
        style={{ WebkitTextSizeAdjust: '100%' }}
        suppressHydrationWarning
      >
        {(process.env.NEXT_PUBLIC_APP_ENV ?? process.env.NODE_ENV) !== 'production' && (
          <DevHeader />
        )}
        <NextUIProvider>
          <AuthProvider>
            <Suspense fallback={<Loading />}>{children}</Suspense>
          </AuthProvider>
          <ToastViewport />
        </NextUIProvider>
      </body>
    </html>
  )
}
