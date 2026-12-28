'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Monitor, Smartphone, X } from 'lucide-react'

import { LandingDraftProvider } from '@/components/landing/LandingContentProvider'
import HackathonsSection from '@/components/landing/onboarding/HackathonsSection'
import { LandingPage } from '@/components/landing/OnboardingLanding'
import type { LandingContentDocument } from '@/types/landing'
import { cn } from '@/utils/cn'

// 별도 URL이나 저장 요청 없이 실제 랜딩과 같은 컴포넌트를 선택한 화면 너비로 렌더링한다.
export default function LandingPreview({
  draft,
  onClose
}: {
  draft: LandingContentDocument
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [archive, setArchive] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [body, setBody] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const overlay = dialog.current!
    overlay.showModal()
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      overlay.close()
      root.style.overflow = previous
    }
  }, [])

  function prepareFrame(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument
    if (!doc) return
    doc.documentElement.lang = 'ko'
    doc.documentElement.className = document.documentElement.className
    doc.body.className = document.body.className
    for (const style of document.querySelectorAll('style, link[rel="stylesheet"]')) {
      doc.head.append(style.cloneNode(true))
    }
    setBody(doc.body)
  }
  function followAnchor(event: MouseEvent) {
    const link = (event.target as Element).closest('a')
    if (!link) return
    event.preventDefault()
    const href = link.getAttribute('href')
    if (href === '/archive/') {
      setArchive(true)
      body?.ownerDocument.defaultView?.scrollTo(0, 0)
    }
    if (href?.startsWith('#')) body?.ownerDocument.getElementById(href.slice(1))?.scrollIntoView()
  }
  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      aria-label="홈페이지 미리보기"
      className="m-0 h-dvh max-h-none w-full max-w-none bg-gray-100 p-0 font-pretendard text-white backdrop:bg-black/75"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-gray-200 bg-black px-4 py-2">
          <strong className="text-sm">초안 미리보기</strong>
          <button
            type="button"
            className="rounded-full border border-gray-300 px-3 py-2 text-sm"
            onClick={() => {
              setArchive(!archive)
              body?.ownerDocument.defaultView?.scrollTo(0, 0)
            }}
          >
            {archive ? '홈' : '활동 기록'}
          </button>
          <span className="text-sm text-gray-700 mobile:hidden">
            게시글 목록과 외부 페이지 이동은 생략됩니다.
          </span>
          <div className="flex items-center gap-1">
            {[false, true].map((narrow) => {
              const Icon = narrow ? Smartphone : Monitor
              return (
                <button
                  key={String(narrow)}
                  type="button"
                  aria-label={narrow ? '모바일 너비' : '전체 너비'}
                  aria-pressed={mobile === narrow}
                  className={cn(
                    'grid size-10 place-items-center rounded-full',
                    mobile === narrow ? 'bg-white text-black' : 'text-gray-700 hover:bg-gray-100'
                  )}
                  onClick={() => setMobile(narrow)}
                >
                  <Icon size={18} />
                </button>
              )
            })}
            <button
              type="button"
              aria-label="미리보기 닫기"
              onClick={onClose}
              className="ml-1 grid size-10 place-items-center rounded-full hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <iframe
          title="홈페이지 초안"
          srcDoc="<!doctype html><html lang='ko'><head></head><body></body></html>"
          onLoad={(event) => prepareFrame(event.currentTarget)}
          className={cn(
            'mx-auto min-h-0 w-full flex-1 border-0 bg-black',
            mobile && 'max-w-[375px]'
          )}
        />
        {body &&
          createPortal(
            <div onClickCapture={followAnchor}>
              <LandingDraftProvider value={draft}>
                {archive ? (
                  <div className="gdg-home">
                    <HackathonsSection />
                  </div>
                ) : (
                  <LandingPage preview />
                )}
              </LandingDraftProvider>
            </div>,
            body
          )}
      </div>
    </dialog>
  )
}
