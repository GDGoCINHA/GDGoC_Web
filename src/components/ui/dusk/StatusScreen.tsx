import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import EmberBackdrop from '@/components/ui/dusk/EmberBackdrop'
import gdgocPcLogo from '@public/icons/gdgocIcon/pc.svg'

const BRAND_CLASS = 'flex items-center gap-[11px]'

export interface StatusScreenProps {
  title: string
  description: ReactNode
  /** 제목 위에 놓는 선 그림. 로딩의 진행 막대와 같은 선이 화면마다 다르게 멈춰 있다. */
  figure?: ReactNode
  /** 401·404 같은 상태 코드. */
  code?: string | number
  /** 버튼들. */
  actions?: ReactNode
  /** 제목과 설명 사이. 로딩의 진행 막대 자리다. */
  children?: ReactNode
  /** 로딩은 정적 HTML 맨 앞에 남는다. h1 이면 검색 엔진이 화면 제목을 "불러오는 중" 으로 읽는다. */
  titleAs?: 'h1' | 'p'
  /** 로딩은 잠깐 떴다 사라지므로 로고를 링크로 만들지 않는다. */
  linkBrand?: boolean
}

/**
 * 로딩·401·403·404·500 이 함께 쓰는 전체 화면 틀.
 *
 * 로딩에서 에러로 넘어갈 때 로고·제목·바닥글이 제자리에 있어야 같은 사이트로 읽힌다.
 * 화면마다 따로 그리면 다시 어긋나므로 바탕과 배치는 여기서만 정한다.
 */
export default function StatusScreen({
  title,
  description,
  figure,
  code,
  actions,
  children,
  linkBrand = true,
  titleAs: Title = 'h1'
}: StatusScreenProps) {
  const brand = (
    <>
      <Image src={gdgocPcLogo} alt="" priority className="block h-[22px] w-auto opacity-85" />
      <span className="text-[13px] text-dusk-ink-800">GDGoC INHA</span>
    </>
  )

  return (
    <div className="relative flex min-h-svh flex-col justify-between gap-12 overflow-hidden break-keep bg-dusk-base px-[clamp(20px,4vw,44px)] pb-[34px] pt-[30px] font-pretendard text-dusk-ink-100">
      <EmberBackdrop>
        <div
          aria-hidden
          className="viewport-backdrop z-0 opacity-[0.28] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.5'/></svg>\")"
          }}
        />
      </EmberBackdrop>
      {/* iOS 에서 루트 배경을 노을 끝색으로 바꾸는 표시이기도 하다. globals.css 참고. */}
      <div aria-hidden className="ios-top-guard z-10" />

      <div className="relative flex">
        {linkBrand ? (
          // 글자 높이만으로는 누를 곳이 좁다. 음수 여백으로 자리는 두고 터치 영역만 넓힌다.
          <Link href="/" className={`${BRAND_CLASS} -m-2.5 p-2.5`}>
            {brand}
          </Link>
        ) : (
          <div className={BRAND_CLASS}>{brand}</div>
        )}
      </div>

      <main className="relative mx-auto flex w-full max-w-[476px] flex-col items-start gap-[22px]">
        {(figure || code) && (
          <div className="mb-1.5 flex w-full items-center gap-5">
            {code && <span className="text-[15px] font-medium text-ember">{code}</span>}
            {figure}
          </div>
        )}
        <Title className="text-balance text-[clamp(30px,4.6vw,58px)] font-semibold leading-[1.16] tracking-[-0.04em]">
          {title}
        </Title>
        {children}
        <div className="text-[15px] leading-[1.7] text-dusk-ink-300">{description}</div>
        {actions && <div className="mt-3 flex flex-wrap gap-2.5">{actions}</div>}
      </main>

      {/* 노을이 가장 밝은 자리라 다른 바닥글보다 밝은 글자를 쓴다. */}
      <div className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-[13px] text-dusk-ink-200">
        <span>모두가 함께하는 성장을 꿈꿉니다.</span>
        <span>Inha University</span>
      </div>
    </div>
  )
}
