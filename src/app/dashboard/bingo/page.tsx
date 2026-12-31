'use client'

import Link from 'next/link'
import { useMemo } from 'react'

import {
  ADMIN_CAPTION,
  ADMIN_CARD,
  ADMIN_CONTAINER,
  ADMIN_PAGE,
  ADMIN_TITLE
} from '@/components/admin/dashboard/adminStyles'
import { BINGO_TEAM_NUMBERS } from '@/constant/bingo'
import { useBingoRankings } from '@/hooks/useBingoRankings'

export default function DashboardBingoPage() {
  const rankings = useBingoRankings()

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
          {BINGO_TEAM_NUMBERS.map((teamNumber) => {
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
