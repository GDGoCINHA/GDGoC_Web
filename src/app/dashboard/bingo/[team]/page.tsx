import { notFound } from 'next/navigation'

import BingoBoard from '@/components/event/bingo/BingoBoard'
import { BINGO_TEAM_NUMBERS } from '@/constant/bingo'

type DashboardBingoTeamPageProps = {
  params: Promise<{
    team: string
  }>
}

const TEAM_PARAMS = BINGO_TEAM_NUMBERS.map(String)

export function generateStaticParams() {
  return TEAM_PARAMS.map((team) => ({ team }))
}

export default async function DashboardBingoTeamPage({ params }: DashboardBingoTeamPageProps) {
  const { team } = await params

  if (!TEAM_PARAMS.includes(team)) {
    notFound()
  }

  return (
    <BingoBoard
      teamNumber={Number(team)}
      editable
      backHref="/dashboard/bingo"
      backLabel="빙고 관리로"
    />
  )
}
