'use client'

import { type MouseEvent, type ReactNode, useEffect, useId, useRef } from 'react'

import { cn } from '@/utils/cn'

const PANEL_WIDTH = {
  sm: 'max-w-[560px]',
  md: 'max-w-[720px]',
  lg: 'max-w-[900px]'
} as const

interface DuskDialogProps {
  title: string
  description?: ReactNode
  size?: keyof typeof PANEL_WIDTH
  /** Esc 와 바깥 클릭으로도 닫는다. 읽기만 하는 창에서 켠다. 입력하는 창에서는 적던 내용이 사라진다. */
  dismissible?: boolean
  /** 본문이 길어도 아래에 항상 보이는 자리. 저장 버튼을 둔다. */
  footer?: ReactNode
  onClose: () => void
  children: ReactNode
}

/** 창이 떠 있는 동안 뒤 화면이 같이 스크롤되면 어디를 보고 있는지 잃는다. */
function useBodyScrollLock() {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])
}

/** 열리면 창으로, 닫히면 창을 연 버튼으로 포커스를 옮긴다. */
function useDialogFocus() {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement
    panelRef.current?.focus()
    return () => {
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  return panelRef
}

function useEscapeKey(enabled: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!enabled) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, onEscape])
}

/**
 * 상세·편집 창의 공용 틀. 공개 화면과 운영 페이지가 함께 쓴다.
 *
 * 제목과 `footer` 는 고정하고 본문만 스크롤한다. 전체를 스크롤시키면 긴 지원서에서
 * 닫기와 저장이 화면 밖으로 나간다. 여는 쪽이 조건부로 렌더한다.
 */
export default function DuskDialog({
  title,
  description,
  size = 'md',
  dismissible = false,
  footer,
  onClose,
  children
}: DuskDialogProps) {
  const titleId = useId()
  const panelRef = useDialogFocus()
  const pressedBackdrop = useRef(false)

  useBodyScrollLock()
  useEscapeKey(dismissible, onClose)

  const isBackdrop = (event: MouseEvent) => event.target === event.currentTarget

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dusk-base/80 px-4 py-6 font-pretendard backdrop-blur-sm"
      // 본문 글자를 끌어서 고르다 바깥에서 손을 떼도 click 은 배경에서 난다. 누른 자리도 배경일 때만 닫는다.
      onMouseDown={(event) => {
        pressedBackdrop.current = isBackdrop(event)
      }}
      onClick={(event) => {
        if (dismissible && pressedBackdrop.current && isBackdrop(event)) onClose()
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'flex max-h-full w-full flex-col overflow-hidden rounded-[20px] border border-dusk-line bg-dusk-field text-dusk-ink-100 shadow-[0_14px_30px_rgba(0,0,0,0.45)] outline-none',
          PANEL_WIDTH[size]
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-dusk-line-soft px-6 py-5 mobile:px-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[20px] font-semibold tracking-[-0.025em]">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 break-keep text-[13px] leading-[1.6] text-dusk-ink-700">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap rounded-full border border-dusk-line px-[18px] py-2 text-[13px] text-dusk-ink-500 transition-colors hover:border-ember hover:text-dusk-ink-100"
          >
            닫기
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 mobile:px-5">
          {children}
        </div>

        {footer ? (
          <footer className="shrink-0 border-t border-dusk-line-soft px-6 py-4 mobile:px-5">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  )
}
