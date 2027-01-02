'use client'

import type { AxiosInstance } from 'axios'
import { type ReactNode, useMemo } from 'react'

import { SubmittedFileList } from '@/components/recruit/files/SubmittedFileList'
import { FormAnswerSections } from '@/components/recruit/form/FormAnswerSections'
import { RecruitAnswerView } from '@/components/recruit/form/RecruitAnswerView'
import DuskDialog from '@/components/ui/dusk/DuskDialog'
import { formatMajorLabel } from '@/constant/majorOptions'
import { ENROLLMENT_LABELS, GENDER_LABELS } from '@/constant/recruitMember'
import {
  coreApplicationFiles,
  myMemberApplicationFiles,
  type SubmittedFileSource
} from '@/services/recruit/recruitFileClient'
import type { MyCoreApplicationDetail, MyMemberApplication } from '@/types/profile'
import type { RecruitFormAnswer } from '@/types/recruitForm'
import { formatPhoneNumberDisplay } from '@/utils/phoneNumber'
import { formatSemesterLabel } from '@/utils/semester'

const formatDateTime = (value?: string | null) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="w-24 shrink-0 text-[15px] text-dusk-ink-700">{label}</span>
      <span className="break-all text-[15px] text-dusk-ink-100">{value}</span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-dusk-line-soft bg-dusk-base p-4">
      <p className="text-[13px] text-dusk-ink-700">{title}</p>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function LongAnswer({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Section title={label}>
      <div className="whitespace-pre-wrap break-keep text-[15px] leading-[1.75] text-dusk-ink-200">
        {children}
      </div>
    </Section>
  )
}

function FormAnswers({
  answers,
  fileSource
}: {
  answers: RecruitFormAnswer[]
  fileSource: SubmittedFileSource
}) {
  return (
    <FormAnswerSections
      answers={answers}
      headingClassName="pt-2 text-[15px] font-semibold text-dusk-ink-200"
    >
      {(answer) => (
        <LongAnswer label={answer.label}>
          <RecruitAnswerView answer={answer} fileSource={fileSource} />
        </LongAnswer>
      )}
    </FormAnswerSections>
  )
}

interface ApplicationDetailModalProps {
  title: string
  apiClient: AxiosInstance
  /** 둘 중 하나만 채운다. 로딩 중에는 둘 다 null 이다. */
  core?: MyCoreApplicationDetail | null
  member?: MyMemberApplication | null
  loading?: boolean
  error?: string | null
  onClose: () => void
}

/**
 * 마이페이지에서 내가 낸 지원서를 펼쳐 본다.
 *
 * 운영진 대시보드의 상세 모달과 겉모습은 닮았지만 그쪽은 합불 처리 UI 가 붙어 있어 재사용하지 않는다.
 * 여기서는 읽기만 하며, 검토 메모·검토자는 서버가 애초에 내려주지 않는다.
 */
export default function ApplicationDetailModal({
  title,
  apiClient,
  core = null,
  member = null,
  loading = false,
  error = null,
  onClose
}: ApplicationDetailModalProps) {
  const coreApplicationId = core?.applicationId ?? null
  const fileSource = useMemo(
    () =>
      coreApplicationId === null
        ? myMemberApplicationFiles(apiClient)
        : coreApplicationFiles(apiClient, coreApplicationId),
    [apiClient, coreApplicationId]
  )

  return (
    <DuskDialog title={title} dismissible onClose={onClose}>
      {loading ? <p className="text-[15px] text-dusk-ink-800">불러오는 중…</p> : null}
      {error ? (
        <p role="alert" className="text-[15px] text-signal-err">
          {error}
        </p>
      ) : null}

      {core ? (
        <div className="space-y-4">
          <Section title="기본 정보">
            <div className="space-y-2">
              <Field label="이름" value={core.snapshot.name} />
              <Field label="학번" value={core.snapshot.studentId} />
              <Field label="전공" value={formatMajorLabel(core.snapshot.major)} />
              <Field label="전화번호" value={formatPhoneNumberDisplay(core.snapshot.phone)} />
              <Field label="이메일" value={core.snapshot.email} />
              <Field label="지원 팀" value={core.team} />
              <Field label="제출 시각" value={formatDateTime(core.createdAt)} />
            </div>
          </Section>

          <FormAnswers answers={core.formAnswers} fileSource={fileSource} />

          <Section title="첨부 파일">
            {core.files.length > 0 ? (
              <SubmittedFileList files={core.files} source={fileSource} />
            ) : (
              <p className="text-[15px] text-dusk-ink-800">첨부 파일이 없습니다.</p>
            )}
          </Section>
        </div>
      ) : null}

      {member ? (
        <div className="space-y-4">
          <Section title="기본 정보">
            <div className="space-y-2">
              <Field label="이름" value={member.name} />
              <Field label="학번" value={member.studentId} />
              <Field label="전공" value={formatMajorLabel(member.major)} />
              <Field
                label="재학 상태"
                value={ENROLLMENT_LABELS[member.enrolledClassification ?? ''] ?? '-'}
              />
              <Field label="성별" value={GENDER_LABELS[member.gender ?? ''] ?? '-'} />
              <Field label="생년월일" value={member.birth ?? '-'} />
              <Field label="전화번호" value={formatPhoneNumberDisplay(member.phoneNumber)} />
              <Field label="이메일" value={member.email} />
              <Field label="지원 학기" value={formatSemesterLabel(member.admissionSemester)} />
              <Field label="제출 시각" value={formatDateTime(member.createdAt)} />
              <Field label="회비 입금" value={member.isPayed ? '입금 완료' : '미입금'} />
            </div>
          </Section>

          <FormAnswers answers={member.formAnswers} fileSource={fileSource} />

          {member.proofFile ? (
            <Section title="증빙 서류">
              <SubmittedFileList files={[member.proofFile]} source={fileSource} />
            </Section>
          ) : null}
        </div>
      ) : null}
    </DuskDialog>
  )
}
