'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Menu, User, X } from 'lucide-react'
import gdgocPcLogo from '@public/icons/gdgocIcon/pc.svg'
import { useLandingContent } from '../LandingContentProvider'
import HeaderApplyLink from '@/components/ui/common/HeaderApplyLink'
import { useAuth } from '@/hooks/useAuth'
import { canOpenDashboard, hasAtLeast } from '@/utils/auth/role'

const sections = [
  ['archive', '활동 기록'],
  ['activities', '활동 소개'],
  ['board', '게시판'],
  ['faq', 'FAQ']
]

export default function LandingHeader({
  preview,
  archive = false
}: {
  preview: boolean
  archive?: boolean
}) {
  const header = useRef<HTMLElement>(null)
  const { faqs } = useLandingContent()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const doc = header.current!.ownerDocument
    const view = doc.defaultView!
    const mark = () => {
      let active = ''
      for (const [id] of sections) {
        const target = doc.getElementById(id)
        if (target && target.getBoundingClientRect().top <= 145) active = id
      }
      setCurrent(active)
    }
    mark()
    view.addEventListener('scroll', mark, { passive: true })
    return () => view.removeEventListener('scroll', mark)
  }, [])
  useEffect(() => {
    if (!open) return
    const doc = header.current!.ownerDocument
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        doc.getElementById('hamburger')?.focus()
      }
    }
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    doc.addEventListener('keydown', close)
    doc.addEventListener('pointerdown', outside)
    return () => {
      doc.removeEventListener('keydown', close)
      doc.removeEventListener('pointerdown', outside)
    }
  }, [open])
  return (
    <header
      ref={header}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <div className="wrap row">
        <a
          className="brand"
          href={archive ? '/' : '#top'}
          aria-label="GDGoC INHA 홈"
          onClick={() => setOpen(false)}
        >
          <Image src={gdgocPcLogo} alt="" priority />
          <span className="fullName">
            Google Developer Group<small>Inha University</small>
          </span>
          <span className="shortName">GDGoC INHA</span>
        </a>
        <button
          id="hamburger"
          aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={open}
          aria-controls="homeMenu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="i" /> : <Menu className="i" />}
        </button>
        <nav className={open ? 'open' : ''} id="homeMenu" aria-label="주 메뉴">
          {sections
            .filter(([id]) => !(preview && id === 'board') && (id !== 'faq' || faqs.length > 0))
            .map(([id, label]) => (
              <a
                key={id}
                href={
                  id === 'board'
                    ? '/board/'
                    : archive && id !== 'archive'
                      ? '/onboarding/#' + id
                      : '#' + id
                }
                aria-current={
                  (archive ? id === 'archive' : current === id && id !== 'board')
                    ? 'true'
                    : undefined
                }
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            ))}
          {hasAtLeast(user?.userRole, 'LEAD') && (
            <Link href="/dashboard/landing/">온보딩 관리</Link>
          )}
          {canOpenDashboard(user?.userRole) && <Link href="/dashboard/">운영</Link>}
        </nav>
        <div className="row header-actions">
          <Link
            id="login"
            className="pill tiny"
            href={user ? '/profile/' : '/login?next=%2Fprofile%2F'}
          >
            <User className="i" />
            {user ? '내 정보' : '로그인'}
          </Link>
          <HeaderApplyLink className="pill tiny primary" />
        </div>
      </div>
    </header>
  )
}
