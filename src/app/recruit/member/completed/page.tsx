'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import { useLandingContent } from '@/components/landing/LandingContentProvider'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import { GdgLogo } from '@/components/ui/design-system'
import { formatKoreanPeriod } from '@/constant/recruitSchedule'
import { useMemberRecruit } from '@/hooks/useMemberRecruit'
import { useRecruitGuide } from '@/hooks/useRecruitDocument'
import { useRecruitMemberPeriod } from '@/hooks/useRecruitMemberPeriod'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-3">
      <h2 className="text-[15px] font-medium text-dusk-ink-200">{title}</h2>
      <div className="flex w-full flex-col gap-2.5">{children}</div>
    </section>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-[14px] border border-[rgba(240,234,228,0.12)] px-5 py-[18px]">
      {children}
    </div>
  )
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full items-start gap-2.5">
      <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-dusk-ink-700" />
      <div className="flex-1 text-[15px] leading-[1.75] text-dusk-ink-300">{children}</div>
    </div>
  )
}

function LabeledBullet({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Bullet>
      <span className="mr-2 font-medium text-dusk-ink-100">{label}</span>
      <span>{children}</span>
    </Bullet>
  )
}

function Footnote({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] text-dusk-ink-800">{children}</p>
}

function CoreMemberPromoSection() {
  return (
    <section className="relative left-1/2 w-[100dvw] -translate-x-1/2 overflow-hidden min-h-[640px] mobile:min-h-[572px]">
      <div
        aria-hidden
        className="absolute inset-0 bg-center bg-no-repeat bg-[length:100%_auto] mobile:hidden"
        style={{ backgroundImage: "url('/images/recruit/core_pic.jpeg')" }}
      />
      <div
        aria-hidden
        className="absolute inset-0 hidden mobile:block bg-center bg-no-repeat bg-[length:100%_auto]"
        style={{ backgroundImage: "url('/images/recruit/core_pic_m.jpg')" }}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,color-mix(in_srgb,var(--color-dusk-raise)_55%,transparent)_56%,color-mix(in_srgb,var(--color-dusk-raise)_95%,transparent)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-dusk-raise)_0%,color-mix(in_srgb,var(--color-dusk-raise)_70%,transparent)_50%,var(--color-dusk-raise)_100%)]"
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[720px] flex-col items-center justify-center gap-10 px-6 py-16 text-center text-dusk-ink-100 mobile:gap-8 mobile:px-5 mobile:py-10">
        <div className="flex flex-col items-center gap-6 mobile:gap-4">
          <h3 className="whitespace-pre-line text-[clamp(20px,2.4vw,26px)] font-semibold leading-[1.4] tracking-[-0.02em]">
            {'잠깐!\n혹시 코어 멤버에 대해 들어보셨나요?'}
          </h3>

          <div className="whitespace-pre-line text-[15px] leading-[1.8] text-dusk-ink-400">
            {`코어 멤버는 GDGoC INHA 활동의 꽃,
동아리를 직접 기획하고 운영하는 핵심 운영진입니다.

행사를 만들고, 팀을 이끌고,
동아리의 방향을 함께 고민합니다.

단순한 참여를 넘어 직접 만들어보고 싶다면,

.
.
.`}
          </div>
        </div>

        <Link
          href="/recruit/core"
          className="inline-flex items-center justify-center rounded-full bg-ember px-12 py-4 text-[15px] font-medium text-ember-ink transition-colors hover:bg-dusk-ink-100 hover:text-dusk-base mobile:px-10 mobile:py-3.5"
        >
          코어 멤버 모집 바로가기
        </Link>
      </div>
    </section>
  )
}

/** 집중 모집 기간을 정해 두었으면 그것을, 아니면 부원 모집 기간을 안내한다. */
function RecruitPeriodSection() {
  const memberRecruit = useMemberRecruit()
  const { period } = useRecruitMemberPeriod()
  const { intensiveOpenAt, intensiveCloseAt } = period?.notice ?? {}
  const intensive =
    intensiveOpenAt && intensiveCloseAt
      ? formatKoreanPeriod(intensiveOpenAt, intensiveCloseAt)
      : null

  return (
    <Section title="모집 안내">
      <Card>
        <LabeledBullet label={intensive ? '집중 모집 기간' : '부원 모집'}>
          {intensive ?? memberRecruit.period}
        </LabeledBullet>
      </Card>
      {intensive && memberRecruit.always ? (
        <Footnote>이후 상시 모집으로 전환됩니다.</Footnote>
      ) : null}
    </Section>
  )
}

/**
 * 회비와 톡방 안내.
 *
 * 받지 못했을 때 예전 계좌를 대신 보이지 않는다. 계좌가 바뀐 뒤라면 돈이 엉뚱한 곳으로 간다.
 */
function PaymentSections() {
  const { guide, failed, reload } = useRecruitGuide()

  if (!guide) {
    return (
      <Section title="회비 안내">
        <Card>
          <p className="text-[15px] text-dusk-ink-300">
            {failed ? '회비 안내를 불러오지 못했습니다.' : '불러오는 중...'}
          </p>
          {failed ? (
            <button
              type="button"
              onClick={reload}
              className="self-start text-sm text-ember underline underline-offset-2"
            >
              다시 시도
            </button>
          ) : null}
        </Card>
      </Section>
    )
  }

  const { fee, chatNotes } = guide
  return (
    <>
      <Section title="회비 안내">
        <Card>
          <LabeledBullet label="회비">{fee.amount}</LabeledBullet>
          <LabeledBullet label="입금 계좌">{fee.account}</LabeledBullet>
          {fee.notes.map((note) => (
            <Bullet key={note}>{note}</Bullet>
          ))}
        </Card>
        {fee.footnote ? <Footnote>{fee.footnote}</Footnote> : null}
      </Section>

      {chatNotes.length > 0 ? (
        <Section title="동아리 톡방 초대 안내">
          <Card>
            {chatNotes.map((note) => (
              <Bullet key={note}>{note}</Bullet>
            ))}
          </Card>
        </Section>
      ) : null}
    </>
  )
}

export default function RecruitSubmit() {
  const searchParams = useSearchParams()
  const isFromRecruit = searchParams.get('from') === 'recruit'
  const { contact } = useLandingContent()

  return (
    <main className="mx-auto w-full max-w-[760px] px-[clamp(20px,5vw,44px)] pb-[100px] pt-14">
      <div className="flex items-center gap-3">
        <GdgLogo mode="auto" />
        <h1 className="text-[clamp(24px,2.8vw,34px)] font-semibold leading-[1.26] tracking-[-0.03em]">
          {isFromRecruit ? 'GDGoC INHA 지원 완료' : 'GDGoC INHA 일정 안내'}
        </h1>
      </div>

      <div className="mt-8 flex w-full flex-col gap-8">
        {isFromRecruit && (
          <section className="w-full">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">지원해주셔서 감사합니다.</h2>
            <p className="mt-2 text-[15px] text-dusk-ink-600">아래 안내 사항을 확인해 주세요.</p>
          </section>
        )}

        <RecruitPeriodSection />
        <PaymentSections />

        <Section title="문의 방법">
          <Card>
            <Bullet>
              <span className="mr-2 font-medium text-dusk-ink-100">카카오톡 오픈채팅</span>
              <br />
              <SafeExternalLink
                href={contact.openChatUrl}
                className="break-all text-sm text-tag-info underline"
                fallback={contact.openChatUrl}
              >
                {contact.openChatUrl}
              </SafeExternalLink>
            </Bullet>
            <Bullet>
              <span className="mr-2 font-medium text-dusk-ink-100">인스타그램 DM</span>
              <br />
              <span>@gdgoc.inha</span>
            </Bullet>
          </Card>
        </Section>

        <CoreMemberPromoSection />
      </div>
    </main>
  )
}
