'use client'

import { useCallback, useEffect, useState } from 'react'

import { resetRecruitDocuments } from '@/hooks/useRecruitDocument'
import { readClubError } from '@/services/club/clubClient'
import { fetchRecruitDocument } from '@/services/recruit/recruitFormClient'
import type { RecruitDocument } from '@/types/recruitForm'

/**
 * 모집 문서 하나를 받아 고치고 통째로 저장한다.
 *
 * 고치기 시작할 때 받은 판 번호를 함께 보낸다. 그 사이 다른 운영진이 저장했으면 서버가 거절하므로
 * 서로의 수정을 모르고 덮어쓰지 않는다.
 */
export function useDocumentDraft<T>(
  path: string,
  send: (document: RecruitDocument<T>) => Promise<RecruitDocument<T>>
) {
  const [saved, setSaved] = useState<RecruitDocument<T> | null>(null)
  const [draft, setDraft] = useState<T | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const dirty = saved !== null && JSON.stringify(draft) !== JSON.stringify(saved.content)

  const load = useCallback(async () => {
    setError(null)
    setMessage(null)
    try {
      const document = await fetchRecruitDocument<T>(path)
      setSaved(document)
      setDraft(document.content)
    } catch {
      setError('불러오지 못했습니다. 잠시 후 다시 시도해 주세요.')
    }
  }, [path])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const change = (next: T) => {
    setDraft(next)
    setMessage(null)
  }

  /** `content` 는 빈 줄을 지우는 등 다듬은 문서다. */
  const save = async (content: T) => {
    if (!saved) return
    setSaving(true)
    setError(null)
    setMessage(null)
    try {
      const next = await send({ revision: saved.revision, content })
      resetRecruitDocuments()
      setSaved(next)
      setDraft(next.content)
      setMessage('저장했습니다. 지원 화면에 바로 반영됩니다.')
    } catch (err) {
      setError(readClubError(err, '저장에 실패했습니다.'))
    } finally {
      setSaving(false)
    }
  }

  return { saved: saved?.content ?? null, draft, dirty, saving, message, error, load, change, save }
}
