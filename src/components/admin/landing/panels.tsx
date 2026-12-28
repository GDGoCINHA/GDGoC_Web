'use client'

import type { AxiosInstance } from 'axios'

import { ListRow, moveItem } from '@/components/admin/landing/ListRow'
import { PhotoField } from '@/components/admin/landing/PhotoField'
import {
  DuskField,
  DUSK_INPUT,
  DUSK_OPTION,
  DUSK_SELECT,
  DUSK_TEXTAREA
} from '@/components/ui/dusk/DuskForm'
import { LANDING_ABOUT_STYLE, LANDING_CONTENT_FALLBACK } from '@/constant/landingContent'
import {
  LANDING_BADGE_TONE_LABEL,
  type LandingActivity,
  type LandingBadgeTone,
  type LandingContentDocument,
  type LandingFaq,
  type LandingHackathon,
  type LandingPhoto
} from '@/types/landing'

export interface PanelProps {
  document: LandingContentDocument
  onChange: (next: LandingContentDocument) => void
  apiClient: AxiosInstance
}

/** 새 항목을 만들 때 쓰는 빈 사진. 서버 검증이 `/images/` 또는 `https://` 만 받는다. */
const BLANK_PHOTO: LandingPhoto = {
  src: '/images/landing/opening-web.jpg',
  alt: '사진 설명을 입력해 주세요.',
  caption: '',
  focusY: 50
}

const RESET_BUTTON =
  'shrink-0 rounded-full border border-white/22 px-4 py-2 text-[13px] text-dusk-ink-400 transition-colors hover:border-blue/60 hover:text-dusk-ink-100'

/**
 * 현재 영역의 기본값만 복원한다. 첫 사진과 마지막 사진은 활동 기록에서 관리한다.
 *
 * 사진을 되돌릴 방법이 사실상 이것뿐이다 — 사진 칸은 파일 업로드만 받고 주소를 직접 적을 수
 * 없어서, 한 번 갈아끼우면 원래 파일을 어디선가 구해 다시 올려야 한다. 기본 사진은 배포 안에
 * 그대로 들어 있으므로 여기서 되돌리면 아무것도 내려받지 않아도 된다.
 *
 * 되돌려도 초안까지다. 방문자에게 나가려면 저장하고 발행해야 한다.
 */
function resetSection<K extends keyof LandingContentDocument>(
  document: LandingContentDocument,
  onChange: (next: LandingContentDocument) => void,
  ...keys: K[]
) {
  return () => {
    if (
      !window.confirm(
        '이 영역을 기본값으로 되돌립니다.\n\n여기서 고친 내용은 사라집니다. 계속할까요?'
      )
    ) {
      return
    }

    const next = { ...document }
    for (const key of keys) {
      next[key] = LANDING_CONTENT_FALLBACK[key]
    }
    const original = LANDING_CONTENT_FALLBACK
    if (keys.some((key) => key === 'hero')) next.hero = { ...next.hero, photo: document.hero.photo }
    if (keys.some((key) => key === 'photoStrip')) {
      next.hero = { ...next.hero, photo: original.hero.photo }
      next.hackathonIntro = { ...next.hackathonIntro, photo: original.hackathonIntro.photo }
    }
    if (keys.some((key) => key === 'hackathons'))
      next.hackathonIntro = { ...original.hackathonIntro, photo: document.hackathonIntro.photo }
    onChange(next)
  }
}

function PanelHeading({
  title,
  body,
  onReset
}: {
  title: string
  body: string
  onReset?: () => void
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
        <p className="mt-2.5 text-[15px] leading-[1.7] text-dusk-ink-600">{body}</p>
      </div>
      {onReset && (
        <button type="button" onClick={onReset} className={RESET_BUTTON}>
          기본값으로 되돌리기
        </button>
      )}
    </div>
  )
}

const ADD_BUTTON =
  'w-full rounded-xl border border-dashed border-white/24 px-6 py-4 text-sm text-dusk-ink-400 transition-colors hover:border-blue/60 hover:text-dusk-ink-100'

export function HeroPanel({ document, onChange }: PanelProps) {
  const { hero } = document
  const patch = (next: Partial<typeof hero>) =>
    onChange({ ...document, hero: { ...hero, ...next } })

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="히어로"
        body="첫 화면의 소개 문구와 하단의 모집 안내 문구를 관리합니다."
        onReset={resetSection(document, onChange, 'hero')}
      />

      {/* 소개 문구 중 강조할 부분을 분리한다. 화면에서는 이어져 보인다. */}
      <DuskField label="소개 문구 앞부분">
        <textarea
          rows={2}
          value={hero.titleLead}
          onChange={(event) => patch({ titleLead: event.target.value })}
          className={DUSK_TEXTAREA}
        />
      </DuskField>

      <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <DuskField label="강조할 이름" hint="굵게 붙어 보이는 부분">
          <input
            type="text"
            value={hero.titleAccent}
            onChange={(event) => patch({ titleAccent: event.target.value })}
            className={DUSK_INPUT}
          />
        </DuskField>
        <DuskField label="소개 문구 끝맺음" hint="‘에서’처럼 강조 문구 뒤에 바로 이어집니다.">
          <input
            type="text"
            value={hero.titleTail}
            onChange={(event) => patch({ titleTail: event.target.value })}
            className={DUSK_INPUT}
          />
        </DuskField>
      </div>

      <DuskField label="설명">
        <input
          type="text"
          value={hero.description}
          onChange={(event) => patch({ description: event.target.value })}
          className={DUSK_INPUT}
        />
      </DuskField>

      <DuskField label="모집 안내 문구" hint="홈 하단의 지원하기 버튼 옆에 표시됩니다.">
        <input
          type="text"
          value={hero.ctaNote}
          onChange={(event) => patch({ ctaNote: event.target.value })}
          className={DUSK_INPUT}
        />
      </DuskField>
    </div>
  )
}

export function AboutPanel({ document, onChange }: PanelProps) {
  const { about } = document
  const patch = (next: Partial<typeof about>) =>
    onChange({ ...document, about: { ...about, ...next } })

  const patchValue = (index: number, next: Partial<(typeof about.values)[number]>) =>
    patch({ values: about.values.map((item, i) => (i === index ? { ...item, ...next } : item)) })

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="소개"
        body="첫 화면 아래 커뮤니티 소개입니다. 네 칸의 번호와 색은 GDG 4색에 묶여 있어 문구만 바꿉니다."
        onReset={resetSection(document, onChange, 'about')}
      />

      {/* 제목은 두 줄로 끊어 그린다. 한 줄에 몰아 쓰면 좁은 화면에서 아무 데서나 끊긴다. */}
      <DuskField label="제목 첫 줄">
        <input
          type="text"
          value={about.heading[0] ?? ''}
          onChange={(event) => patch({ heading: [event.target.value, about.heading[1] ?? ''] })}
          className={DUSK_INPUT}
        />
      </DuskField>
      <DuskField label="제목 둘째 줄">
        <input
          type="text"
          value={about.heading[1] ?? ''}
          onChange={(event) => patch({ heading: [about.heading[0] ?? '', event.target.value] })}
          className={DUSK_INPUT}
        />
      </DuskField>

      <DuskField label="소개글">
        <textarea
          rows={3}
          value={about.body}
          onChange={(event) => patch({ body: event.target.value })}
          className={DUSK_TEXTAREA}
        />
      </DuskField>

      <div className="flex flex-col gap-4">
        {about.values.map((value, index) => (
          <div
            key={index}
            className="flex flex-col gap-[18px] rounded-[14px] border border-white/12 p-5"
          >
            <div className="flex items-baseline gap-2.5">
              <span className={`text-sm font-medium ${LANDING_ABOUT_STYLE[index]?.colorClass}`}>
                {LANDING_ABOUT_STYLE[index]?.index}
              </span>
              <span className="text-[13px] text-dusk-ink-700">번호와 색은 바꿀 수 없습니다.</span>
            </div>
            <DuskField label="제목">
              <input
                type="text"
                value={value.title}
                onChange={(event) => patchValue(index, { title: event.target.value })}
                className={DUSK_INPUT}
              />
            </DuskField>
            <DuskField label="설명">
              <textarea
                rows={2}
                value={value.body}
                onChange={(event) => patchValue(index, { body: event.target.value })}
                className={DUSK_TEXTAREA}
              />
            </DuskField>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ContactPanel({ document, onChange }: PanelProps) {
  const { contact } = document
  const patch = (next: Partial<typeof contact>) =>
    onChange({ ...document, contact: { ...contact, ...next } })

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="문의 · 학기"
        body="바닥글과 FAQ에 표시할 연락처와 모집 화면에 표시할 학기를 설정합니다."
        onReset={resetSection(document, onChange, 'contact', 'semesterLabel')}
      />

      <DuskField label="공식 메일">
        <input
          type="email"
          value={contact.email}
          onChange={(event) => patch({ email: event.target.value })}
          className={DUSK_INPUT}
        />
      </DuskField>

      <DuskField label="카카오톡 오픈채팅 주소" hint="https:// 로 시작해야 저장됩니다.">
        <input
          type="url"
          value={contact.openChatUrl}
          onChange={(event) => patch({ openChatUrl: event.target.value })}
          className={DUSK_INPUT}
        />
      </DuskField>

      {/* FAQ 답변에 적힌 메일 주소는 여기 값과 같을 때만 링크가 걸린다. 답변 문구를 직접
          바꾸지 않고 주소만 고치면 옛 주소가 글자로 남는다. */}
      <p className="rounded-[14px] border border-white/12 px-5 py-4 text-[13px] leading-[1.7] text-dusk-ink-700">
        FAQ 답변 안에 메일 주소를 적어 두셨다면 그쪽도 함께 고쳐 주세요. 답변 문구는 FAQ 탭에서
        바꿉니다.
      </p>

      <DuskField
        label="학기 표기"
        hint="2027-1처럼 입력하세요. 발행하면 홈의 모집 배지, 지원하기 제목, Core·Member 지원서에 반영됩니다."
      >
        <input
          type="text"
          value={document.semesterLabel}
          onChange={(event) => onChange({ ...document, semesterLabel: event.target.value })}
          className={DUSK_INPUT}
        />
      </DuskField>
    </div>
  )
}

export function PhotoStripPanel({ document, onChange, apiClient }: PanelProps) {
  const { hero, photoStrip, hackathonIntro } = document
  const set = (next: LandingPhoto[]) => onChange({ ...document, photoStrip: next })

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="활동 기록"
        body="사진 순서대로 홈에서 자동 재생됩니다. 아래 행사 목록과 연결하면 연도와 설명을 함께 보여 줍니다."
        onReset={resetSection(document, onChange, 'photoStrip')}
      />

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">첫 사진 · 로그인 화면 공용</h3>
        <PhotoField
          events={document.hackathons}
          photo={hero.photo}
          onChange={(photo) => onChange({ ...document, hero: { ...hero, photo } })}
          apiClient={apiClient}
          previewClassName="h-[clamp(200px,26vw,320px)]"
        />
        <h3 className="mt-5 text-lg font-semibold">중간 사진</h3>
        {photoStrip.map((photo, index) => (
          <ListRow
            key={index}
            index={index}
            total={photoStrip.length}
            onMove={(from, to) => set(moveItem(photoStrip, from, to))}
            onRemove={(at) => set(photoStrip.filter((_, i) => i !== at))}
          >
            <PhotoField
              events={document.hackathons}
              photo={photo}
              onChange={(next) => set(photoStrip.map((item, i) => (i === index ? next : item)))}
              apiClient={apiClient}
              previewClassName="h-[180px]"
            />
          </ListRow>
        ))}
      </div>

      {/* 서버가 6장까지만 받는다. 넘기면 저장에서 400 이라 버튼을 미리 잠근다. */}
      <button
        type="button"
        disabled={photoStrip.length >= 6}
        onClick={() => set([...photoStrip, { ...BLANK_PHOTO }])}
        className={`${ADD_BUTTON} disabled:opacity-40`}
      >
        + 사진 추가 ({photoStrip.length}/6)
      </button>
      <h3 className="text-lg font-semibold">마지막 사진</h3>
      <PhotoField
        events={document.hackathons}
        photo={hackathonIntro.photo}
        onChange={(photo) =>
          onChange({ ...document, hackathonIntro: { ...hackathonIntro, photo } })
        }
        apiClient={apiClient}
        previewClassName="h-[200px]"
      />
    </div>
  )
}

export function ActivitiesPanel({ document, onChange }: PanelProps) {
  const { activities } = document
  const set = (next: LandingActivity[]) => onChange({ ...document, activities: next })
  const patch = (index: number, next: Partial<LandingActivity>) =>
    set(activities.map((item, i) => (i === index ? { ...item, ...next } : item)))

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="활동"
        body="각 활동의 이름과 설명을 관리합니다. 순서를 바꾸면 페이지에도 그대로 반영됩니다."
        onReset={resetSection(document, onChange, 'activities')}
      />

      <div className="flex flex-col gap-4">
        {activities.map((activity, index) => (
          <ListRow
            key={index}
            index={index}
            total={activities.length}
            showNumber
            onMove={(from, to) => set(moveItem(activities, from, to))}
            onRemove={(at) => set(activities.filter((_, i) => i !== at))}
          >
            <DuskField label="이름">
              <input
                type="text"
                value={activity.title}
                onChange={(event) => patch(index, { title: event.target.value })}
                className={DUSK_INPUT}
              />
            </DuskField>
            <DuskField label="설명">
              <input
                type="text"
                value={activity.body}
                onChange={(event) => patch(index, { body: event.target.value })}
                className={DUSK_INPUT}
              />
            </DuskField>
          </ListRow>
        ))}
      </div>

      <button
        type="button"
        disabled={activities.length >= 12}
        onClick={() => set([...activities, { title: '새 활동', body: '설명을 입력해 주세요.' }])}
        className={`${ADD_BUTTON} disabled:opacity-40`}
      >
        + 활동 추가 ({activities.length}/12)
      </button>
    </div>
  )
}

export function HackathonsPanel({ document, onChange }: PanelProps) {
  const { hackathonIntro, hackathons } = document
  const set = (next: LandingHackathon[]) => onChange({ ...document, hackathons: next })
  const patch = (index: number, next: Partial<LandingHackathon>) =>
    set(hackathons.map((item, i) => (i === index ? { ...item, ...next } : item)))

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="행사 정보"
        body="사진이 없는 행사도 전체 기록에 표시됩니다. 행사명을 변경했다면 사진 연결을 확인해 주세요."
        onReset={resetSection(document, onChange, 'hackathons')}
      />

      <div className="flex flex-col gap-4 rounded-[14px] border border-white/12 p-5">
        <DuskField label="전체 기록 하단 제목">
          <input
            type="text"
            value={hackathonIntro.heading}
            onChange={(event) =>
              onChange({
                ...document,
                hackathonIntro: { ...hackathonIntro, heading: event.target.value }
              })
            }
            className={DUSK_INPUT}
          />
        </DuskField>
        <DuskField label="전체 기록 하단 설명">
          <textarea
            rows={2}
            value={hackathonIntro.body}
            onChange={(event) =>
              onChange({
                ...document,
                hackathonIntro: { ...hackathonIntro, body: event.target.value }
              })
            }
            className={DUSK_TEXTAREA}
          />
        </DuskField>
      </div>

      <div className="flex flex-col gap-4">
        {hackathons.map((item, index) => (
          <ListRow
            key={index}
            index={index}
            total={hackathons.length}
            onMove={(from, to) => set(moveItem(hackathons, from, to))}
            onRemove={(at) => set(hackathons.filter((_, i) => i !== at))}
          >
            <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(160px,1fr))]">
              <DuskField label="연도" hint="아직 안 정해졌으면 —">
                <input
                  type="text"
                  value={item.year}
                  onChange={(event) => patch(index, { year: event.target.value })}
                  className={DUSK_INPUT}
                />
              </DuskField>
              <DuskField label="배지 문구">
                <input
                  type="text"
                  value={item.badge}
                  onChange={(event) => patch(index, { badge: event.target.value })}
                  className={DUSK_INPUT}
                />
              </DuskField>
              <DuskField label="배지 색">
                <select
                  value={item.badgeTone}
                  onChange={(event) =>
                    patch(index, { badgeTone: event.target.value as LandingBadgeTone })
                  }
                  className={DUSK_SELECT}
                >
                  {(Object.keys(LANDING_BADGE_TONE_LABEL) as LandingBadgeTone[]).map((tone) => (
                    <option key={tone} value={tone} className={DUSK_OPTION}>
                      {LANDING_BADGE_TONE_LABEL[tone]}
                    </option>
                  ))}
                </select>
              </DuskField>
            </div>

            <DuskField label="행사명">
              <input
                type="text"
                value={item.title}
                onChange={(event) => patch(index, { title: event.target.value })}
                className={DUSK_INPUT}
              />
            </DuskField>
            <DuskField label="설명">
              <textarea
                rows={3}
                value={item.body}
                onChange={(event) => patch(index, { body: event.target.value })}
                className={DUSK_TEXTAREA}
              />
            </DuskField>
          </ListRow>
        ))}
      </div>

      <button
        type="button"
        disabled={hackathons.length >= 12}
        onClick={() =>
          set([
            ...hackathons,
            {
              year: '—',
              title: '새 행사',
              badge: '내부 행사',
              badgeTone: 'INTERNAL',
              body: '설명을 입력해 주세요.'
            }
          ])
        }
        className={`${ADD_BUTTON} disabled:opacity-40`}
      >
        + 행사 추가 ({hackathons.length}/12)
      </button>
    </div>
  )
}

export function FaqPanel({ document, onChange }: PanelProps) {
  const { faqs } = document
  const set = (next: LandingFaq[]) => onChange({ ...document, faqs: next })
  const patch = (index: number, next: Partial<LandingFaq>) =>
    set(faqs.map((item, i) => (i === index ? { ...item, ...next } : item)))

  return (
    <div className="flex flex-col gap-7">
      <PanelHeading
        title="FAQ"
        body="자주 묻는 질문과 답을 관리합니다. 답변은 빈 줄로 문단을 나눕니다 — 문단마다 한 줄로 보입니다."
        onReset={resetSection(document, onChange, 'faqs')}
      />

      <div className="flex flex-col gap-4">
        {faqs.map((faq, index) => (
          <ListRow
            key={index}
            index={index}
            total={faqs.length}
            onMove={(from, to) => set(moveItem(faqs, from, to))}
            onRemove={(at) => set(faqs.filter((_, i) => i !== at))}
          >
            <DuskField label="질문">
              <input
                type="text"
                value={faq.question}
                onChange={(event) => patch(index, { question: event.target.value })}
                className={DUSK_INPUT}
              />
            </DuskField>
            <DuskField label="답변" hint="줄바꿈 하나가 문단 하나다.">
              <textarea
                rows={5}
                value={faq.answer.join('\n')}
                onChange={(event) =>
                  patch(index, {
                    // 빈 줄은 버린다. 서버가 빈 문자열을 거부하고, 화면에서도 빈 문단은 틈만 만든다.
                    answer: event.target.value.split('\n').filter((line) => line.trim() !== '')
                  })
                }
                className={DUSK_TEXTAREA}
              />
            </DuskField>
          </ListRow>
        ))}
      </div>

      <button
        type="button"
        disabled={faqs.length >= 12}
        onClick={() => set([...faqs, { question: '새 질문', answer: ['답변을 입력해 주세요.'] }])}
        className={`${ADD_BUTTON} disabled:opacity-40`}
      >
        + 질문 추가 ({faqs.length}/12)
      </button>
    </div>
  )
}
