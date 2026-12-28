import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export default function HeaderApplyLink({ className }: { className?: string }) {
  return (
    <Link
      href="/recruit/"
      className={cn(
        'group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-sm font-semibold transition-colors hover:bg-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue max-[530px]:px-3',
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5 text-black">
        지원하기
        <ArrowUpRight
          size={16}
          aria-hidden
          className="max-[530px]:hidden motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </span>
    </Link>
  )
}
