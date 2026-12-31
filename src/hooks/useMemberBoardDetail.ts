'use client'

import axios, { type AxiosInstance } from 'axios'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { toast } from '@/lib/toast'
import { readClubError } from '@/services/club/clubClient'

export interface UseMemberBoardDetailOptions<T> {
  /** 목록 경로. 슬래시로 끝난다. */
  listPath: string
  /** 다시 그려도 같은 함수여야 한다. 바뀔 때마다 글을 다시 읽는다. */
  fetchDetail: (id: number, client: AxiosInstance) => Promise<T>
  deletePost: (client: AxiosInstance, id: number) => Promise<void>
}

/** 회원 전용 게시판(공지·자유)의 상세 조회와 삭제. 비로그인은 로그인 화면으로 보낸다. */
export const useMemberBoardDetail = <T>({
  listPath,
  fetchDetail,
  deletePost
}: UseMemberBoardDetailOptions<T>) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const { apiClient } = useAuthenticatedApi()

  const idParam = searchParams.get('id')
  const id = idParam ? Number(idParam) : NaN

  const [detail, setDetail] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // 목록과 같은 게이트를 상세에도 건다 — 링크로 직접 들어올 수 있다.
  const isLoggedIn = Boolean(user)

  useEffect(() => {
    if (isLoggedIn) return
    router.replace(
      `/login?next=${encodeURIComponent(idParam ? `${listPath}detail/?id=${idParam}` : listPath)}`
    )
  }, [idParam, isLoggedIn, listPath, router])

  useEffect(() => {
    if (!isLoggedIn) return

    if (!Number.isFinite(id)) {
      setLoading(false)
      setError('잘못된 접근입니다.')
      return
    }

    let alive = true
    setLoading(true)
    setError(null)
    setNotFound(false)

    fetchDetail(id, apiClient)
      .then((data) => {
        if (alive) setDetail(data)
      })
      .catch((err) => {
        if (!alive) return
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true)
        } else {
          setError('글을 불러오지 못했습니다.')
        }
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [apiClient, fetchDetail, id, isLoggedIn])

  const handleDelete = useCallback(async () => {
    if (!Number.isFinite(id)) return
    if (!window.confirm('정말 삭제하시겠습니까?')) return

    setDeleting(true)
    try {
      await deletePost(apiClient, id)
      toast.success('글을 삭제했습니다.')
      router.push(listPath)
    } catch (err) {
      toast.error(readClubError(err, '삭제에 실패했습니다.'))
    } finally {
      setDeleting(false)
    }
  }, [apiClient, deletePost, id, listPath, router])

  return { apiClient, user, isLoggedIn, detail, loading, notFound, error, deleting, handleDelete }
}
