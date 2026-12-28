import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

export const DUSK_LABEL = 'text-sm font-medium text-gray-800'

const CONTROL_BASE =
  'w-full appearance-none rounded-xl border border-gray-300 bg-gray-50 text-[15px] text-dusk-ink-100 outline-none transition-colors placeholder:text-dusk-ink-800 focus:border-blue focus:ring-2 focus:ring-blue/20 disabled:opacity-50 mobile:text-base'

export const DUSK_INPUT = `${CONTROL_BASE} px-4 py-3.5`

export const DUSK_SELECT = `${CONTROL_BASE} cursor-pointer px-4 py-3.5 text-dusk-ink-200`

export const DUSK_TEXTAREA = `${CONTROL_BASE} resize-y p-4 leading-[1.8]`

/**
 * 고칠 수 없는 값. 흐리게 두어 옆의 입력칸과 구분한다 — 눌러도 안 되는 칸이
 * 같은 밝기면 왜 안 써지는지 알 수 없다.
 */
export const DUSK_INPUT_READONLY =
  'w-full appearance-none rounded-xl border border-gray-200 bg-black px-4 py-3.5 text-[15px] text-dusk-ink-800 outline-none mobile:text-base'

/** `<select>` 의 펼친 목록은 배경을 상속하지 않는다. 옵션마다 직접 칠해야 흰 목록이 안 뜬다. */
export const DUSK_OPTION = 'bg-dusk-field text-dusk-ink-100'

/** 목록 화면의 주 버튼(글쓰기 등). 폼 제출 버튼보다 한 단 작다. */
export const DUSK_PRIMARY_BUTTON =
  'whitespace-nowrap rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-900 disabled:opacity-50'

export const DUSK_GHOST_BUTTON =
  'whitespace-nowrap rounded-full border border-gray-300 px-[22px] py-[11px] text-sm text-dusk-ink-400 transition-colors hover:border-white/50 hover:text-dusk-ink-100 disabled:opacity-50'

export const DUSK_SUBMIT_BUTTON =
  'flex-1 rounded-full bg-white px-6 py-4 text-center text-[15px] font-semibold text-black transition-colors hover:bg-gray-900 disabled:opacity-50'

export const DUSK_CANCEL_BUTTON =
  'whitespace-nowrap rounded-full border border-gray-300 px-[26px] py-4 text-[15px] text-dusk-ink-400 transition-colors hover:border-white/50 hover:text-dusk-ink-100 disabled:opacity-50'

export const DUSK_DANGER_BUTTON =
  'whitespace-nowrap rounded-full border border-red/60 px-[22px] py-[11px] text-sm text-signal-err transition-colors hover:bg-red/12 disabled:opacity-50'

export const DUSK_CHECKBOX = 'size-[17px] shrink-0 cursor-pointer accent-blue'

/** 하나만 고르는 알약 버튼. 라디오보다 손가락으로 누르기 쉬워 모바일에서 낫다. */
export const DUSK_CHIP =
  'cursor-pointer whitespace-nowrap rounded-full border border-white/16 px-[22px] py-3 text-[15px] text-dusk-ink-400 transition-colors hover:border-white/40 hover:text-dusk-ink-100'

export const DUSK_CHIP_ACTIVE =
  'cursor-pointer whitespace-nowrap rounded-full border border-blue bg-blue/15 px-[22px] py-3 text-[15px] text-ember'

export interface DuskFieldProps {
  label: string
  /** 라벨 뒤에 붉은 별표를 붙인다. */
  required?: boolean
  /** 입력칸 아래 회색 안내. 글자 수 제한이나 붙여넣기 안내처럼 상시 보이는 문구를 넣는다. */
  hint?: ReactNode
  /** 붉게 뜨는 검증 문구. 있으면 hint 대신 이쪽이 보인다. */
  error?: ReactNode
  className?: string
  /**
   * 컨트롤이 여럿인 묶음(선택지 버튼·체크박스 목록)이면 켠다.
   *
   * `<label>` 은 자기 안의 **첫 번째** 컨트롤에 클릭을 넘긴다. 선택지 묶음을 label 로
   * 감싸면 라벨 글자나 여백을 누른 것이 첫 선택지를 고른 것이 되어, 누른 적 없는 답이
   * 켜진다. 복수 선택에서는 그 뒤에 진짜로 고른 것이 더해져 두 개가 켜진 것처럼 보인다.
   */
  group?: boolean
  children: ReactNode
}

export function DuskField({
  label,
  required,
  hint,
  error,
  className,
  group,
  children
}: DuskFieldProps) {
  const content = (
    <>
      <span className={DUSK_LABEL}>
        {label}
        {required && <span className="text-signal-err"> *</span>}
      </span>
      {children}
      {error ? (
        <span className="text-[13px] text-signal-err">{error}</span>
      ) : (
        hint && <span className="text-[13px] text-dusk-ink-800">{hint}</span>
      )}
    </>
  )
  const classes = cn('flex flex-col gap-2', className)

  if (group) {
    return (
      <div role="group" aria-label={label} className={classes}>
        {content}
      </div>
    )
  }
  return <label className={classes}>{content}</label>
}
