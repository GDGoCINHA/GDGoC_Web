'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  fetchRecruitData,
  RECRUIT_FORM_PATH,
  RECRUIT_GUIDE_PATH,
  RECRUIT_TEAM_FORMS_PATH
} from '@/services/recruit/recruitFormClient'
import type { RecruitType } from '@/types/landing.admin'
import type {
  RecruitDocument,
  RecruitForm,
  RecruitGuide,
  RecruitTeamFormDocument
} from '@/types/recruitForm'

/** 한 화면의 여러 컴포넌트가 같은 문서를 읽으므로 요청을 나눠 쓴다. */
const inflight = new Map<string, Promise<unknown>>()

const load = <T>(path: string): Promise<T> => {
  let request = inflight.get(path)
  if (!request) {
    request = fetchRecruitData<unknown>(path).catch((error) => {
      // 실패한 약속을 남겨두면 다시 열어도 계속 실패한다.
      inflight.delete(path)
      throw error
    })
    inflight.set(path, request)
  }
  return request as Promise<T>
}

/** 문서를 받는 동안의 상태. */
export type RecruitDocumentState<T> = {
  document: T | null
  failed: boolean
  reload: () => void
}

/**
 * 공개된 모집 문서 하나.
 *
 * `reload` 하는 동안에도 받아 둔 문서는 그대로 둔다. 지원서를 쓰는 중에 양식을 다시 받을 때
 * 화면이 내려가면 쓰던 답변이 사라진다.
 */
function useRecruitDocument<T>(path: string): RecruitDocumentState<T> {
  const [document, setDocument] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    setFailed(false)

    load<T>(path)
      .then((next) => {
        if (active) setDocument(next)
      })
      .catch((error) => {
        if (!active) return
        console.error('[리크루팅] 모집 문서를 불러오지 못했습니다.', path, error)
        setFailed(true)
      })

    return () => {
      active = false
    }
  }, [path, version])

  const reload = useCallback(() => {
    inflight.delete(path)
    setVersion((current) => current + 1)
  }, [path])

  return { document, failed, reload }
}

export const useRecruitForm = (recruitType: RecruitType) =>
  useRecruitDocument<RecruitDocument<RecruitForm>>(RECRUIT_FORM_PATH[recruitType])

export const useRecruitTeamForms = () =>
  useRecruitDocument<RecruitTeamFormDocument[]>(RECRUIT_TEAM_FORMS_PATH)

export const useRecruitGuide = () => {
  const { document, failed, reload } =
    useRecruitDocument<RecruitDocument<RecruitGuide>>(RECRUIT_GUIDE_PATH)
  return { guide: document?.content ?? null, failed, reload }
}

/** 관리자가 저장한 뒤 부른다. 나눠 쓰던 응답을 버려 다음 화면이 새 문서를 받는다. */
export const resetRecruitDocuments = () => inflight.clear()
