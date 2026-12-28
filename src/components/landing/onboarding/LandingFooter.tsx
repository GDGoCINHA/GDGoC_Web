'use client'

import Image from 'next/image'
import { ArrowUp } from 'lucide-react'
import { useLandingContent } from '../LandingContentProvider'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import gdgocPcLogo from '@public/icons/gdgocIcon/pc.svg'

export default function LandingFooter() {
  const { contact } = useLandingContent()
  return (
    <footer>
      <div className="wrap headrow">
        <a className="brand" href="#top">
          <Image src={gdgocPcLogo} alt="" />
          <span>GDGoC INHA</span>
        </a>
        <div className="row">
          <a href="/board/">게시판</a>
          <a href={'mailto:' + contact.email}>{contact.email}</a>
          <SafeExternalLink href={contact.openChatUrl} fallback="오픈채팅">
            오픈채팅
          </SafeExternalLink>
          <a href="https://github.com/GDGoCINHA" rel="noopener noreferrer" target="_blank">
            GitHub
          </a>
          <a href="#top" aria-label="맨 위로">
            <ArrowUp className="i" />
          </a>
        </div>
      </div>
    </footer>
  )
}
