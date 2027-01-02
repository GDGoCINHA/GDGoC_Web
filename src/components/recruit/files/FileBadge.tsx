import { extensionOf } from '@/components/recruit/files/fileName'
import { cn } from '@/utils/cn'

/** 확장자를 적은 네모. 작은 그림을 보일 수 없는 파일에 쓴다. */
export function FileBadge({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center bg-ember/15 font-semibold uppercase text-ember',
        className
      )}
    >
      {extensionOf(name) || '파일'}
    </span>
  )
}
