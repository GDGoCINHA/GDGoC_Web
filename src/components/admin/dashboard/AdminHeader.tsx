'use client'

import Image from 'next/image'
import Link from 'next/link'
import { User } from 'lucide-react'

import gdgocPcLogo from '@public/icons/gdgocIcon/pc.svg'

import { ADMIN_HEADER_MENUS, ADMIN_HOME_MENU } from '@/constant/navigation/adminNav'
import { PROFILE_MENU } from '@/constant/navigation/publicNav'
import { useAuth } from '@/hooks/useAuth'
import { formatRole } from '@/utils/auth/role'

/** 대시보드 공통 상단 바. `AdminShell` 이 그린다. */
export default function AdminHeader() {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-50 flex h-[68px] items-center justify-between gap-6 border-b border-admin-line-veil bg-admin-veil font-pretendard text-admin-ink px-[clamp(20px,4vw,44px)] backdrop-blur-[18px]">
      <Link href={ADMIN_HOME_MENU.url} className="flex min-w-0 shrink-0 items-center gap-3">
        <Image
          src={gdgocPcLogo}
          alt="GDGoC INHA"
          width={53}
          height={30}
          className="block h-[30px] w-auto"
          priority
        />
        <span className="flex flex-col gap-0.5 whitespace-nowrap leading-[1.15] mobile:hidden">
          <span className="text-[15px] tracking-[-0.01em] text-admin-ink">GDGoC INHA</span>
          <span className="text-[11px] tracking-[-0.01em] text-admin-ink-soft">
            Admin Dashboard
          </span>
        </span>
      </Link>

      <nav className="flex items-center gap-[clamp(14px,2.4vw,30px)]">
        {[...ADMIN_HEADER_MENUS, PROFILE_MENU].map((menu) => (
          <Link
            key={menu.url}
            href={menu.url}
            className="whitespace-nowrap text-[15px] text-admin-ink-muted transition-colors duration-200 hover:text-admin-ink mobile:hidden"
          >
            {menu.label}
          </Link>
        ))}
        {/* 좁은 화면에서는 글자 메뉴를 접고 공개 화면과 같은 아이콘만 남긴다. */}
        <Link
          href={PROFILE_MENU.url}
          aria-label={PROFILE_MENU.label}
          className="inline-flex size-10 items-center justify-center rounded-full border border-admin-line-strong text-admin-ink-muted pc:hidden"
        >
          <User size={19} />
        </Link>
        <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-admin-line-strong px-3.5 py-1.5 text-[13px] text-admin-ink-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-admin-ok" />
          {formatRole(user?.userRole, user?.admin) || '운영진'}
        </span>
      </nav>
    </header>
  )
}
