import Link from 'next/link'
import type { ReactNode } from 'react'

import { AttachmentList } from '@/components/board/AttachmentList'
import { BoardContent } from '@/components/board/BoardContent'
import { PastSemesterNotice, WrittenSemesterTag } from '@/components/board/WrittenSemester'
import { GdgSiteHeader } from '@/components/ui/design-system'
import { DUSK_GHOST_BUTTON } from '@/components/ui/dusk/DuskForm'
import type { AttachmentResponse, WrittenSemester } from '@/types/board'
import { formatDate } from '@/utils/formatDate'

/** 공지와 자유게시판의 상세 응답이 공통으로 갖는 값. */
interface MemberBoardPost {
  id: number
  title: string
  content: string
  authorName: string
  viewCount: number
  attachments: AttachmentResponse[]
  semester: WrittenSemester
  createdAt: string
}

export interface MemberBoardDetailLayoutProps {
  post: MemberBoardPost
  /** 목록 경로. 슬래시로 끝난다. */
  listPath: string
  canManage: boolean
  deleting: boolean
  onDelete: () => void
  /** 제목 위에 둘 것. 공지의 분류 태그 등. */
  badges?: ReactNode
  /** 본문 아래에 둘 것. 자유게시판의 댓글 등. */
  children?: ReactNode
}

export function MemberBoardDetailLayout({
  post,
  listPath,
  canManage,
  deleting,
  onDelete,
  badges,
  children
}: MemberBoardDetailLayoutProps) {
  return (
    <main className="min-h-screen">
      <GdgSiteHeader />
      <div className="mx-auto w-full max-w-[880px] space-y-6 px-[clamp(20px,5vw,44px)] pb-24 pt-11">
        <Link
          href={listPath}
          className="text-[13px] text-dusk-ink-800 transition-colors hover:text-dusk-ink-100"
        >
          ← 목록으로
        </Link>

        <div className="space-y-2">
          {badges}
          <h1 className="break-keep text-[clamp(25px,3vw,38px)] font-semibold leading-[1.3] tracking-[-0.03em]">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2 text-[13px] text-dusk-ink-800">
            <WrittenSemesterTag semester={post.semester} />
            <span>{post.authorName}</span>
            <span>{formatDate(post.createdAt)}</span>
            {/* 조회수는 서버가 상세 조회마다 +1 한다. 이 값은 이번 조회가 반영된 뒤의 수치다. */}
            <span>조회 {post.viewCount}</span>
          </div>
        </div>

        <PastSemesterNotice semester={post.semester} />

        <BoardContent content={post.content} />

        <AttachmentList attachments={post.attachments} />

        {canManage && (
          <div className="flex gap-3 border-t border-t-[rgba(240,234,228,0.10)] pt-7">
            <Link href={`${listPath}edit?id=${post.id}`} className={DUSK_GHOST_BUTTON}>
              수정
            </Link>
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              aria-busy={deleting}
              className="whitespace-nowrap rounded-full border border-[rgba(196,88,74,0.6)] px-[22px] py-[11px] text-sm text-signal-err transition-colors hover:bg-[rgba(196,88,74,0.12)] disabled:opacity-50"
            >
              {deleting ? '삭제 중...' : '삭제'}
            </button>
          </div>
        )}

        {children}
      </div>
    </main>
  )
}

/** 상세 화면이 열리지 않을 때 문구 아래에 두는 링크. */
export function BackToListLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="mt-4 inline-block text-sm text-dusk-ink-500 underline transition-colors hover:text-dusk-ink-100"
    >
      목록으로
    </Link>
  )
}
