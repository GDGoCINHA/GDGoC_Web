import type { CompletedClub } from '@/types/profile'

export default function CompletedClubs({ clubs }: { clubs: CompletedClub[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-[-0.02em]">완주한 소모임</h2>
      <ul className="mt-6 flex flex-col gap-3">
        {clubs.map((club) => (
          <li
            key={`${club.termName}-${club.name}`}
            className="flex items-center justify-between gap-3.5 rounded-full border border-[rgba(240,234,228,0.09)] bg-[rgba(240,234,228,0.05)] px-[22px] py-[15px]"
          >
            <span className="min-w-0 truncate text-[15px] text-dusk-ink-400">{club.name}</span>
            <span className="shrink-0 text-[13px] text-dusk-ink-700">{club.termName}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
