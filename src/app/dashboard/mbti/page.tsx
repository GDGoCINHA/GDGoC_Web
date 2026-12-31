'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import AdminPagination from '@/components/admin/dashboard/AdminPagination'
import {
  ADMIN_ACCENT_BUTTON,
  ADMIN_CAPTION,
  ADMIN_CARD,
  ADMIN_CONTAINER,
  ADMIN_EMPTY_CELL,
  ADMIN_ERROR_BANNER,
  ADMIN_INSET,
  ADMIN_PAGE,
  ADMIN_TD,
  ADMIN_TD_MUTED,
  ADMIN_TH,
  ADMIN_TITLE,
  ADMIN_TR
} from '@/components/admin/dashboard/adminStyles'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import Loader from '@/components/ui/common/Loader'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'

const MBTI_INPUT =
  'min-w-0 w-full rounded-full border border-admin-line bg-admin-base px-4 py-2.5 text-[15px] text-admin-ink outline-none transition-colors duration-200 focus:border-admin-accent mobile:text-base'

type MbtiResultRow = {
  id: number
  name: string
  studentId: string
  mbtiType: string
  updatedAt: string
  createdAt: string
}

type MbtiResultPage = {
  content?: MbtiResultRow[]
}

type MbtiResultListResponse = {
  code: number
  message: string
  data?: MbtiResultPage | MbtiResultRow[]
  meta?: {
    page: number
    size: number
    totalElements: number
    totalPages: number
  }
}

type MbtiStatsResponse = {
  code: number
  message: string
  data?: {
    totalCount: number
    typeCounts: Array<{
      mbtiType: string
      count: number
    }>
  }
}

type CsvCandidate = {
  name: string
  studentId: string
}

type TeamMatchingResponse = {
  code: number
  message: string
  data?: {
    totalCandidates: number
    uniqueCandidates: number
    matchedCount: number
    unmatchedCount: number
    teamSize: number
      teamCount: number
      teams: Array<{
        teamNumber: number
        members: Array<{
          name: string
          studentId: string
          mbtiType: string | null
          hasMbtiResult: boolean
        }>
      }>
    unmatchedCandidates: Array<{
      name: string
      studentId: string
      reason: string
    }>
  }
}

const splitCsvLine = (line: string): string[] => {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
      continue
    }

    current += char
  }

  result.push(current)
  return result.map((item) => item.trim())
}

const parseCsvCandidates = (raw: string): CsvCandidate[] => {
  const lines = raw
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    return []
  }

  const rows = lines.map(splitCsvLine)
  const firstRow = rows[0]
  const normalizedHeader = firstRow.map((cell) => cell.toLowerCase())

  const nameColumn = normalizedHeader.findIndex(
    (cell) => cell.includes('이름') || cell.includes('name')
  )
  const studentIdColumn = normalizedHeader.findIndex(
    (cell) => cell.includes('학번') || cell.includes('student') || cell.includes('id')
  )

  const hasHeader = nameColumn >= 0 && studentIdColumn >= 0
  const dataRows = hasHeader ? rows.slice(1) : rows

  const resolvedNameColumn = hasHeader ? nameColumn : 0
  const resolvedStudentIdColumn = hasHeader ? studentIdColumn : 1

  if (!hasHeader && firstRow.length < 2) {
    return []
  }

  return dataRows
    .map((row) => ({
      name: (row[resolvedNameColumn] ?? '').trim(),
      studentId: (row[resolvedStudentIdColumn] ?? '').trim()
    }))
    .filter((item) => item.name !== '' && item.studentId !== '')
}

export default function DashboardMbtiPage() {
  const { apiClient } = useAuthenticatedApi()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)

  const [rows, setRows] = useState<MbtiResultRow[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')

  const [typeCounts, setTypeCounts] = useState<Array<{ mbtiType: string; count: number }>>([])

  const teamSize = 6
  const [csvCandidates, setCsvCandidates] = useState<CsvCandidate[]>([])
  const [csvFileName, setCsvFileName] = useState('')
  const [matchingLoading, setMatchingLoading] = useState(false)
  const [matchingError, setMatchingError] = useState<string | null>(null)
  const [matchingResult, setMatchingResult] = useState<TeamMatchingResponse['data'] | null>(null)

  const fetchRows = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await apiClient.get<MbtiResultListResponse>('/admin/game/mbti/results', {
        params: {
          page: page - 1,
          size: 50,
          sort: 'updatedAt',
          dir: 'DESC',
          ...(query.trim() ? { q: query.trim() } : {})
        }
      })

      const payload = response.data?.data
      const content = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.content)
          ? payload.content
          : []

      setRows(content)
      setTotalPages(response.data?.meta?.totalPages || 1)
      setTotalElements(response.data?.meta?.totalElements || 0)
    } catch (e: any) {
      if (isPermissionDenied(e)) setForbidden(true)
      setRows([])
      setTotalPages(1)
      setTotalElements(0)
      setError(e?.response?.data?.message || 'MBTI 결과 목록을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [apiClient, page, query])

  const fetchStats = useCallback(async () => {
    try {
      const response = await apiClient.get<MbtiStatsResponse>('/game/mbti/result/stats')
      const counts = Array.isArray(response.data?.data?.typeCounts)
        ? response.data.data.typeCounts
        : []
      setTypeCounts(counts)
    } catch {
      setTypeCounts([])
    }
  }, [apiClient])

  useEffect(() => {
    void fetchRows()
  }, [fetchRows])

  useEffect(() => {
    void fetchStats()
  }, [fetchStats])

  const handleCsvUpload = async (file: File) => {
    const raw = await file.text()
    const parsed = parseCsvCandidates(raw)

    if (parsed.length === 0) {
      setCsvCandidates([])
      setCsvFileName(file.name)
      setMatchingError('CSV에서 이름/학번 데이터를 읽지 못했습니다. 헤더(이름, 학번) 또는 2열 형식을 확인해 주세요.')
      return
    }

    setCsvCandidates(parsed)
    setCsvFileName(file.name)
    setMatchingError(null)
    setMatchingResult(null)
  }

  const handleRunMatching = async () => {
    if (csvCandidates.length === 0) {
      setMatchingError('먼저 이름, 학번 CSV를 업로드해 주세요.')
      return
    }

    setMatchingLoading(true)
    setMatchingError(null)

    try {
      const response = await apiClient.post<TeamMatchingResponse>('/admin/game/mbti/team-matching', {
        candidates: csvCandidates,
        teamSize
      })
      setMatchingResult(response.data?.data ?? null)
    } catch (e: any) {
      setMatchingResult(null)
      setMatchingError(e?.response?.data?.message || '팀 매칭에 실패했습니다.')
    } finally {
      setMatchingLoading(false)
    }
  }

  const sortedTypeCounts = useMemo(
    () => [...typeCounts].sort((a, b) => b.count - a.count || a.mbtiType.localeCompare(b.mbtiType)),
    [typeCounts]
  )

  if (forbidden) return <ForbiddenScreen />

  return (
    <div className={ADMIN_PAGE}>
      <Loader isLoading={loading || matchingLoading} />

      <section className={`${ADMIN_CONTAINER} pt-[clamp(20px,2.5vw,32px)]`}>
        <p data-admin-reveal className={ADMIN_CAPTION}>
          MBTI
        </p>
        <h1 data-admin-reveal className={`${ADMIN_TITLE} mt-2`}>
          MBTI 결과 관리
        </h1>

        <div className="mt-4 grid gap-4 pc:grid-cols-2">
          <div className={ADMIN_CARD}>
            <p className="text-[13px] text-admin-ink-dim">저장된 MBTI 결과</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{totalElements}명</p>
          </div>
          <div className={ADMIN_CARD}>
            <p className="text-[13px] text-admin-ink-dim">유형 분포</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {sortedTypeCounts.length === 0 ? (
                <span className="text-[13px] text-admin-ink-dim">집계 데이터 없음</span>
              ) : (
                sortedTypeCounts.map((item) => (
                  <span
                    key={item.mbtiType}
                    className="inline-flex rounded-full bg-admin-tag px-3 py-1 text-[13px] text-admin-tag-ink"
                  >
                    {item.mbtiType} {item.count}명
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className={`${ADMIN_CARD} mt-4`}>
          <div className="flex flex-col gap-3 pc:flex-row pc:items-center pc:justify-between">
            <h2 className="text-[17px] font-semibold tracking-[-0.025em]">MBTI 결과 조회</h2>
            <div className="flex w-full gap-2 pc:w-auto">
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setPage(1)
                    setQuery(searchInput)
                  }
                }}
                placeholder="이름/학번/유형 검색"
                aria-label="MBTI 결과 검색"
                className={`${MBTI_INPUT} pc:w-[300px]`}
              />
              <button
                type="button"
                onClick={() => {
                  setPage(1)
                  setQuery(searchInput)
                }}
                className={ADMIN_ACCENT_BUTTON}
              >
                검색
              </button>
            </div>
          </div>

          {error ? (
            <p role="alert" className={ADMIN_ERROR_BANNER}>
              {error}
            </p>
          ) : null}

          <div className="mt-4 overflow-x-auto rounded-2xl border border-admin-line-soft">
            <table className="w-full min-w-max border-collapse">
              <thead>
                <tr>
                  <th className={ADMIN_TH}>이름</th>
                  <th className={ADMIN_TH}>학번</th>
                  <th className={ADMIN_TH}>유형</th>
                  <th className={ADMIN_TH}>수정 시각</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className={ADMIN_EMPTY_CELL}>
                      조회된 MBTI 결과가 없습니다.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id} className={ADMIN_TR}>
                      <td className={ADMIN_TD}>{row.name}</td>
                      <td className={ADMIN_TD}>{row.studentId}</td>
                      <td className={ADMIN_TD}>{row.mbtiType}</td>
                      <td className={ADMIN_TD_MUTED}>
                        {row.updatedAt ? new Date(row.updatedAt).toLocaleString('ko-KR') : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      <section className={`${ADMIN_CONTAINER} pt-4`}>
        <div className={ADMIN_CARD}>
          <h2 className="text-[17px] font-semibold tracking-[-0.025em]">CSV 기반 팀 매칭</h2>
          <p className="mt-1 break-keep text-[13px] text-admin-ink-dim">
            이름, 입학년도 2자리 CSV를 업로드하면 저장된 MBTI 결과와 매칭해 팀을 자동 분배합니다.
          </p>

          <div className="mt-4 grid gap-3 pc:grid-cols-[1fr_auto_auto] pc:items-center">
            <label className="flex cursor-pointer items-center rounded-full border border-admin-line px-4 py-2.5 text-[14px] text-admin-ink-muted transition-colors duration-200 hover:border-admin-accent hover:text-admin-ink">
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  void handleCsvUpload(file)
                }}
              />
              {csvFileName || 'CSV 파일 선택'}
            </label>

            <div className="px-1 text-[13px] text-admin-ink-dim">팀 인원 6명 고정</div>

            <button
              type="button"
              disabled={matchingLoading}
              aria-busy={matchingLoading}
              onClick={handleRunMatching}
              className={ADMIN_ACCENT_BUTTON}
            >
              팀 매칭 실행
            </button>
          </div>

          <div className={`${ADMIN_INSET} mt-3 text-[13px] leading-[1.7] text-admin-ink-dim`}>
            CSV 후보 인원: {csvCandidates.length}명
            <br />
            학번은 `22`, `23`처럼 입학년도 2자리 기준으로 비교합니다.
            <br />
            MBTI 참여자와 미참여자가 팀마다 최대한 고르게 섞이도록 6명씩 편성합니다.
          </div>

          {matchingError ? (
            <p role="alert" className={ADMIN_ERROR_BANNER}>
              {matchingError}
            </p>
          ) : null}

          {matchingResult ? (
            <div className="mt-4 space-y-4">
              <div className="grid gap-3 pc:grid-cols-4">
                <div className={ADMIN_INSET}>
                  <p className="text-[13px] text-admin-ink-dim">원본 후보</p>
                  <p className="text-[17px] font-semibold tabular-nums">
                    {matchingResult.totalCandidates}
                  </p>
                </div>
                <div className={ADMIN_INSET}>
                  <p className="text-[13px] text-admin-ink-dim">중복 제거 후</p>
                  <p className="text-[17px] font-semibold tabular-nums">
                    {matchingResult.uniqueCandidates}
                  </p>
                </div>
                <div className={ADMIN_INSET}>
                  <p className="text-[13px] text-admin-ink-dim">팀 편성 인원</p>
                  <p className="text-[17px] font-semibold tabular-nums">
                    {matchingResult.matchedCount}
                  </p>
                </div>
                <div className={ADMIN_INSET}>
                  <p className="text-[13px] text-admin-ink-dim">편성 제외</p>
                  <p className="text-[17px] font-semibold tabular-nums">
                    {matchingResult.unmatchedCount}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 pc:grid-cols-2">
                {matchingResult.teams.map((team) => (
                  <div key={team.teamNumber} className={ADMIN_INSET}>
                    <p className="text-[17px] font-semibold">Team {team.teamNumber}</p>
                    <ul className="mt-3 space-y-2">
                      {team.members.map((member) => (
                        <li
                          key={`${team.teamNumber}-${member.studentId}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-admin-line-soft px-3 py-2"
                        >
                          <span className="text-[14px]">
                            {member.name} ({member.studentId})
                          </span>
                          <span className="shrink-0 rounded-full bg-admin-tag px-2.5 py-1 text-[12px] text-admin-tag-ink">
                            {member.hasMbtiResult ? member.mbtiType : 'MBTI 미참여'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {matchingResult.unmatchedCandidates.length > 0 ? (
                <div className={ADMIN_INSET}>
                  <p className="text-[17px] font-semibold">매칭 실패 목록</p>
                  <ul className="mt-3 space-y-2">
                    {matchingResult.unmatchedCandidates.map((candidate) => (
                      <li
                        key={`${candidate.studentId}-${candidate.name}`}
                        className="rounded-xl border border-admin-line-soft px-3 py-2 text-[14px]"
                      >
                        {candidate.name} ({candidate.studentId}) - {candidate.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
