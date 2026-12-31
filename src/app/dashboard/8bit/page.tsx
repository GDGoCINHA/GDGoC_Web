'use client'

import { useEffect, useState } from 'react'

import {
  ADMIN_CAPTION,
  ADMIN_CONTAINER,
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_PAGE,
  ADMIN_TABLE_CARD,
  ADMIN_TD,
  ADMIN_TD_MUTED,
  ADMIN_TH,
  ADMIN_TITLE,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { unwrapApiResponse } from '@/utils/api/unwrap'

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_API_URL

type Rhythm8BeatScoreRow = {
  rank: number
  id: number
  phoneNumber: string
  nickname: string
  score: number
  stageReached: number
  createdAt: string
  updatedAt: string
}

const COLUMNS = [
  '순위',
  'ID',
  '닉네임',
  '전화번호',
  '점수',
  '도달 스테이지',
  '생성 시각',
  '수정 시각'
]

const formatDateTime = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(date)
}

export default function Dashboard8BitPage() {
  const { authorizedFetch } = useAuthenticatedApi()
  const [scores, setScores] = useState<Rhythm8BeatScoreRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)

  useEffect(() => {
    let isMounted = true
    let hasLoaded = false
    let intervalId: number | undefined

    const loadScores = async () => {
      if (!API_BASE_URL) {
        if (isMounted) {
          setScores([])
          setError('API 기본 주소가 설정되지 않았습니다.')
          setIsLoading(false)
        }
        return
      }

      try {
        const response = await authorizedFetch(`${API_BASE_URL}/admin/game/rythm8beat/scores`, {
          cache: 'no-store'
        })

        if (!response.ok) {
          throw new Error('8bit 순위표를 불러오지 못했습니다.')
        }

        const nextScores = unwrapApiResponse<Rhythm8BeatScoreRow[]>(await response.json())

        if (isMounted) {
          hasLoaded = true
          setScores(Array.isArray(nextScores) ? nextScores : [])
          setError(null)
        }
      } catch (err) {
        if (isMounted) {
          if (!isPermissionDenied(err)) {
            setError('8bit 순위표를 불러오지 못했습니다.')
            return
          }

          // 다시 요청해도 계속 막히므로 자동 새로고침을 멈춘다.
          window.clearInterval(intervalId)
          // 이미 순위표를 보고 있었다면 화면을 바꾸지 않고 안내만 한다.
          if (hasLoaded) setError('권한이 없어 자동 새로고침을 멈췄습니다.')
          else setForbidden(true)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadScores()

    intervalId = window.setInterval(() => {
      void loadScores()
    }, 10000)

    return () => {
      isMounted = false
      window.clearInterval(intervalId)
    }
  }, [authorizedFetch])

  if (forbidden) return <ForbiddenScreen />

  return (
    <main className={ADMIN_PAGE}>
      <div className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          8bit
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>8bit 게임 순위표</h1>
          <span className="text-[13px] text-admin-ink-dim">
            총 {scores.length}건 · 10초마다 자동 새로고침{isLoading ? ' · 불러오는 중' : ''}
          </span>
        </div>

        {error ? (
          <p role="alert" className={ADMIN_ERROR_BANNER}>
            {error}
          </p>
        ) : null}

        <div className={`${ADMIN_TABLE_CARD} mt-4`}>
          <table className="w-full min-w-max border-collapse">
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column} className={ADMIN_TH}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scores.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className={ADMIN_EMPTY_CELL}>
                    {isLoading ? '순위표를 불러오는 중입니다.' : '저장된 점수가 없습니다.'}
                  </td>
                </tr>
              ) : (
                scores.map((score) => (
                  <tr key={score.id} className={ADMIN_TR}>
                    <td className={`${ADMIN_TD} tabular-nums`}>{score.rank}</td>
                    <td className={`${ADMIN_TD_MUTED} tabular-nums`}>{score.id}</td>
                    <td className={ADMIN_TD}>{score.nickname}</td>
                    <td className={ADMIN_TD_MUTED}>{score.phoneNumber}</td>
                    <td className={`${ADMIN_TD} tabular-nums`}>{score.score}</td>
                    <td className={`${ADMIN_TD} tabular-nums`}>{score.stageReached}</td>
                    <td className={ADMIN_TD_MUTED}>{formatDateTime(score.createdAt)}</td>
                    <td className={ADMIN_TD_MUTED}>{formatDateTime(score.updatedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
