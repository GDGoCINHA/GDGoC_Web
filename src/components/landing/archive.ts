import type { LandingContentDocument, LandingHackathon, LandingPhoto } from '@/types/landing'

export type ActivityRecord = {
  title: string
  photo?: LandingPhoto
  event?: LandingHackathon
  subtitle?: string
}

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ')

// 기존 캡션은 '행사명 · 부제' 형식이다. 같은 이름의 행사가 여러 번 열리면
// '연도 · 행사명'으로 구분한다. Build with AI와 Build with AI : AINGTHON은 별개다.
export function eventCaption(event: LandingHackathon, events: LandingHackathon[]) {
  return events.some(
    (other) => other !== event && normalize(other.title) === normalize(event.title)
  )
    ? event.year.trim() + ' · ' + event.title.trim()
    : event.title.trim()
}

export function photoLink(photo: LandingPhoto, events: LandingHackathon[]) {
  const parts = (photo.caption || '').trim().split(/\s+·\s+/)
  for (let end = parts.length; end > 0; end--) {
    const name = normalize(parts.slice(0, end).join(' · '))
    if (!name) continue
    const matches = events.filter(
      (event) =>
        normalize(event.title) === name || normalize(event.year + ' · ' + event.title) === name
    )
    if (matches.length === 1) return { event: matches[0], subtitle: parts.slice(end).join(' · ') }
  }
  return { event: undefined, subtitle: '' }
}

export function activityRecords({
  hero,
  photoStrip,
  hackathonIntro,
  hackathons
}: LandingContentDocument) {
  const photos = [hero.photo, ...photoStrip, hackathonIntro.photo]
  const seen = new Set<LandingHackathon>()
  const records: ActivityRecord[] = photos.map((photo) => {
    const { event, subtitle } = photoLink(photo, hackathons)
    if (event) seen.add(event)
    return { photo, event, title: event?.title || photo.caption?.trim() || photo.alt, subtitle }
  })
  for (const event of hackathons) {
    if (!seen.has(event)) records.push({ title: event.title, event })
  }
  return records
}
