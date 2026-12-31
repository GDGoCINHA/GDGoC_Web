'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import {
  ADMIN_CAPTION,
  ADMIN_CARD,
  ADMIN_CONTAINER,
  ADMIN_PAGE,
  ADMIN_TITLE
} from '@/components/admin/dashboard/adminStyles'
import { unwrapApiResponse } from '@/utils/api/unwrap'

const TEAM_NUMBERS = Array.from({ length: 10 }, (_, index) => index + 1)
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_API_URL

type TeamRankingEntry = {
  teamNumber: number
  checkedCount: number
  rank: number
}

async function fetchRankings() {
  if (!API_BASE_URL) {
    return []
  }

  const response = await fetch(`${API_BASE_URL}/game/bingo/boards`, {
    credentials: 'include',
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('빙고 현황을 불러오지 못했습니다.')
  }

  const payload = unwrapApiResponse<TeamRankingEntry[]>(await response.json())
  return Array.isArray(payload) ? payload : []
}

export default function DashboardBingoPage() {
  const [rankings, setRankings] = useState<TeamRankingEntry[]>([])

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
    }, 10000)

    return () => {
      isMounted = false
      window.clearInterval(intervalId)
    }
  }, [])

  const rankingMap = useMemo(
    () => new Map(rankings.map((entry) => [entry.teamNumber, entry])),
    [rankings]
  )

  return (
    <main className={ADMIN_PAGE}>
      <div className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          Bingo
        </p>
        <div data-admin-reveal className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className={ADMIN_TITLE}>빙고 관리</h1>
          <span className="break-keep text-[13px] text-admin-ink-dim">
            팀을 선택하면 빙고 체크를 수정할 수 있습니다.
          </span>
        </div>

        <div className="mt-4 grid gap-4 pc:grid-cols-2">
          {TEAM_NUMBERS.map((teamNumber) => {
            const ranking = rankingMap.get(teamNumber)

            return (
              <Link
                key={teamNumber}
                href={`/dashboard/bingo/${teamNumber}`}
                className={`${ADMIN_CARD} group transition-colors duration-200 hover:border-admin-line-accent hover:bg-admin-row-hover`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className={ADMIN_CAPTION}>TEAM {teamNumber}</p>
                    <h2 className="text-[20px] font-semibold tracking-[-0.025em]">
                      {ranking ? `${ranking.checkedCount}칸 체크` : '기록 없음'}
                    </h2>
                    <p className="text-[14px] text-admin-ink-soft">
                      {ranking ? `현재 ${ranking.rank}위` : '아직 랭킹 데이터가 없습니다.'}
                    </p>
                  </div>
                  <span className="rounded-full border border-admin-line px-3.5 py-1.5 text-[13px] text-admin-ink-muted transition-colors duration-200 group-hover:border-admin-accent group-hover:text-admin-ink">
                    수정
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </main>
  )
}
