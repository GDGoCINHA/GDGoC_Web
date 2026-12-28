'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import { LANDING_CONTENT_FALLBACK, mergeLandingContent } from '@/constant/landingContent'
import { fetchLandingContent } from '@/services/landing/landingClient'
import type { LandingContentDocument } from '@/types/landing'

/**
 * 온보딩에 실릴 콘텐츠를 고른다.
 *
 * 정적 HTML에 지난 학기가 남지 않도록 발행본을 확인할 때까지 학기만 비워 둔다.
 * 발행본이 없거나 조회에 실패하면 기존 기본값을 사용한다.
 */
const LandingContentContext = createContext<LandingContentDocument>(LANDING_CONTENT_FALLBACK)

export const LandingDraftProvider = LandingContentContext.Provider

export function LandingContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<LandingContentDocument>(() => ({
    ...LANDING_CONTENT_FALLBACK,
    semesterLabel: ''
  }))

  useEffect(() => {
    let alive = true

    fetchLandingContent()
      .catch(() => null)
      .then((document) => {
        if (alive) setContent(mergeLandingContent(document))
      })

    return () => {
      alive = false
    }
  }, [])

  return <LandingContentContext.Provider value={content}>{children}</LandingContentContext.Provider>
}

export const useLandingContent = (): LandingContentDocument => useContext(LandingContentContext)
