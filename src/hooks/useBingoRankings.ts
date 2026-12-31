'use client'

import { useEffect, useState } from 'react'

import { unwrapApiResponse } from '@/utils/api/unwrap'

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_API_URL
const REFRESH_INTERVAL_MS = 10000

export type BingoTeamRanking = {
  teamNumber: number
  checkedCount: number
  rank: number
}

async function fetchRankings(): Promise<BingoTeamRanking[]> {
  if (!API_BASE_URL) {
    return []
  }

  const response = await fetch(`${API_BASE_URL}/game/bingo/boards`, {
    credentials: 'include',
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('빙고 순위를 불러오지 못했습니다.')
  }

  const payload = unwrapApiResponse<BingoTeamRanking[]>(await response.json())
  return Array.isArray(payload) ? payload : []
}

/** 팀별 빙고 순위. 10초마다 다시 읽고, 실패하면 빈 목록이 된다. */
export const useBingoRankings = (): BingoTeamRanking[] => {
  const [rankings, setRankings] = useState<BingoTeamRanking[]>([])

  useEffect(() => {
    let isMounted = true

    const loadRankings = async () => {
      try {
        const nextRankings = await fetchRankings()
        if (isMounted) {
          setRankings(nextRankings)
        }
      } catch {
        if (isMounted) {
          setRankings([])
        }
      }
    }

    void loadRankings()
    const intervalId = window.setInterval(() => {
      void loadRankings()
    }, REFRESH_INTERVAL_MS)

    return () => {
      isMounted = false
      window.clearInterval(intervalId)
    }
  }, [])

  return rankings
}
