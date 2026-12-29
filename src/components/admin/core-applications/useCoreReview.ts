'use client'

import type { AxiosInstance } from 'axios'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { useAction } from '@/hooks/useAction'
import { readClubError } from '@/services/club/clubClient'
import {
  createCoreReviewClient,
  type CoreReviewClient
} from '@/services/recruit/recruitCoreReviewClient'
import type { CoreReview } from '@/types/recruitCoreReview'

/**
 * 요청 하나를 보내고 바뀐 심사 상황을 반영한다. 성공했는지 돌려주어 입력칸을 비울지 정하게 한다.
 *
 * `key` 는 누른 버튼을 가리킨다. 처리하는 동안 `pending` 이 이 값이 된다.
 */
export type RunReviewAction = (
  key: string,
  request: (client: CoreReviewClient) => Promise<CoreReview>,
  success: string
) => Promise<boolean>

/** 지원서 하나의 심사 상황. 다른 운영진의 댓글과 투표는 새로고침해야 보인다. */
export function useCoreReview(
  apiClient: AxiosInstance,
  applicationId: number,
  onChange: (review: CoreReview) => void
) {
  const client = useMemo(
    () => createCoreReviewClient(apiClient, applicationId),
    [apiClient, applicationId]
  )
  const [review, setReview] = useState<CoreReview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { pending, run: runAction } = useAction()

  const reload = useCallback(async () => {
    setError(null)
    try {
      const next = await client.fetchReview()
      setReview(next)
      onChange(next)
    } catch (err) {
      setError(readClubError(err, '심사 상황을 불러오지 못했습니다.'))
    }
  }, [client, onChange])

  useEffect(() => {
    void reload()
  }, [reload])

  const run: RunReviewAction = (key, request, success) =>
    runAction(
      key,
      async () => {
        const next = await request(client)
        setReview(next)
        onChange(next)
      },
      { success, failure: '처리하지 못했습니다.' }
    )

  return { client, review, error, pending, reload, run }
}
