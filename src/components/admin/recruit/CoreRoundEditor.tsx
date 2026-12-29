'use client'

import type { AxiosInstance } from 'axios'
import { useEffect, useState } from 'react'

import {
  DuskField,
  DUSK_INPUT,
  DUSK_OPTION,
  DUSK_PRIMARY_BUTTON,
  DUSK_SELECT
} from '@/components/ui/dusk/DuskForm'
import { resetRecruitCorePeriod } from '@/hooks/useRecruitCorePeriod'
import { readClubError } from '@/services/club/clubClient'
import { fetchCoreRound, updateCoreRound } from '@/services/landing/landingClient'
import type { CoreRound } from '@/types/landing.admin'

/** 서버와 같은 형식이다. 어긋나면 저장할 때 거절된다. */
const SESSION_PATTERN = /^20\d{2}-[12]$/

const ROUND_OPTIONS = [1, 2, 3, 4, 5]

const describe = ({ session, round }: CoreRound) => `${session} ${round}차`

/**
 * 운영진 모집 회차와 차수.
 *
 * 새로 들어오는 지원서가 어느 모집에 속하는지를 정한다. 차수를 올리면 앞 차수 불합격자가 다시
 * 지원할 수 있게 되므로 기간과 따로 저장한다.
 */
export default function CoreRoundEditor({ apiClient }: { apiClient: AxiosInstance }) {
  const [current, setCurrent] = useState<CoreRound | null>(null)
  const [session, setSession] = useState('')
  const [round, setRound] = useState(1)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true

    fetchCoreRound(apiClient)
      .then((result) => {
        if (!alive) return
        setCurrent(result)
        setSession(result.session)
        setRound(result.round)
      })
      .catch(() => {
        if (alive) setError('모집 회차를 불러오지 못했습니다.')
      })

    return () => {
      alive = false
    }
  }, [apiClient])

  const next: CoreRound = { session: session.trim(), round }
  const changed =
    current !== null && (next.session !== current.session || next.round !== current.round)

  const handleSave = async () => {
    if (!current) return
    setMessage(null)
    if (!SESSION_PATTERN.test(next.session)) {
      setError('회차는 2027-1 형식으로 입력해 주세요.')
      return
    }
    if (
      !window.confirm(
        `운영진 모집을 ${describe(current)}에서 ${describe(next)}로 바꿉니다.\n\n지금부터 제출되는 지원서는 ${describe(next)}로 저장됩니다. 이미 받은 지원서는 바뀌지 않습니다. 계속할까요?`
      )
    ) {
      return
    }

    setSaving(true)
    setError(null)
    try {
      const saved = await updateCoreRound(apiClient, next)
      resetRecruitCorePeriod()
      setCurrent(saved)
      setSession(saved.session)
      setRound(saved.round)
      setMessage(`${describe(saved)} 모집으로 바꿨습니다.`)
    } catch (err) {
      setError(readClubError(err, '저장에 실패했습니다.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-[14px] border border-[rgba(240,234,228,0.12)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold tracking-[-0.02em]">운영진(Core) 모집 회차</h2>
        {current && (
          <span className="rounded-full bg-[rgba(240,234,228,0.10)] px-2.5 py-1 text-[11px] text-dusk-ink-500">
            현재 {describe(current)}
          </span>
        )}
      </div>

      <p className="text-[13px] leading-[1.7] text-dusk-ink-700">
        새로 제출되는 운영진 지원서가 이 회차와 차수로 저장됩니다. 차수를 올리면 앞 차수 불합격자가
        다시 지원할 수 있고, 이전 지원서는 그대로 남습니다.
      </p>

      <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <DuskField label="회차" hint="2027년 1학기 모집이면 2027-1">
          <input
            type="text"
            value={session}
            onChange={(event) => setSession(event.target.value)}
            disabled={!current}
            placeholder="2027-1"
            className={DUSK_INPUT}
          />
        </DuskField>
        <DuskField label="차수">
          <select
            value={round}
            onChange={(event) => setRound(Number(event.target.value))}
            disabled={!current}
            className={DUSK_SELECT}
          >
            {ROUND_OPTIONS.map((option) => (
              <option key={option} value={option} className={DUSK_OPTION}>
                {option}차
              </option>
            ))}
          </select>
        </DuskField>
      </div>

      {message && <p className="text-[13px] text-signal-ok">{message}</p>}
      {error && (
        <p role="alert" className="text-[13px] text-signal-err">
          {error}
        </p>
      )}

      <div>
        <button
          type="button"
          aria-busy={saving}
          onClick={() => void handleSave()}
          disabled={saving || !changed}
          className={DUSK_PRIMARY_BUTTON}
        >
          {saving ? '저장 중...' : '회차 저장'}
        </button>
      </div>
    </section>
  )
}
