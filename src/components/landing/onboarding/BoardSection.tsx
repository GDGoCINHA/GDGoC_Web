'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, ChevronRight, Search } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { fetchEventList } from '@/services/board/boardClient'
import { fetchFreeList } from '@/services/board/freeClient'
import { fetchNoticeList } from '@/services/board/noticeClient'

const tabs = { events: '행사', notices: '공지', free: '자유' }
type Category = keyof typeof tabs
type Entry = { id: number; title: string; date: string }

// 공개 화면은 행사만 먼저 요청한다. 회원 전용 글은 해당 탭을 열고 로그인했을 때만 읽는다.
export default function BoardSection() {
  const { user } = useAuth()
  const { apiClient } = useAuthenticatedApi()
  const [category, change] = useState<Category>('events')
  const [query, search] = useState('')
  const [posts, setPosts] = useState<Entry[]>([])
  const [status, setStatus] = useState<'loading' | 'failed' | 'ready'>('loading')
  const [attempt, retry] = useState(0)
  const login = !user && category !== 'events'
  const href = '/board/' + category + '/'
  useEffect(() => {
    if (login) return
    let active = true
    setStatus('loading')
    const load = async (): Promise<Entry[]> => {
      const params = {
        page: 0,
        size: 3,
        keyword: query.trim(),
        searchType: 'TITLE_AND_CONTENT' as const
      }
      if (category === 'events') {
        const { items } = await fetchEventList(params)
        return items.map((item) => ({ id: item.id, title: item.title, date: item.eventStartDate }))
      }
      if (category === 'free') {
        const { items } = await fetchFreeList(params, apiClient)
        return items.map((item) => ({ id: item.id, title: item.title, date: item.createdAt }))
      }
      const { items, pinned } = await fetchNoticeList(params, apiClient)
      const rows = params.keyword ? items : [...pinned, ...items]
      return rows
        .filter((item, n) => item.isPublished && rows.findIndex((row) => row.id === item.id) === n)
        .slice(0, 3)
        .map((item) => ({ id: item.id, title: item.title, date: item.createdAt }))
    }
    const timer = setTimeout(
      () => {
        load()
          .then((results) => {
            if (active) {
              setPosts(results)
              setStatus('ready')
            }
          })
          .catch(() => {
            if (active) setStatus('failed')
          })
      },
      query ? 300 : 0
    )
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [category, apiClient, query, login, attempt])

  return (
    <section className="home-section wrap" id="board">
      <div className="headrow chap">
        <h2>
          <Link href="/board/">게시판</Link>
        </h2>
        <Link className="soft" href={href}>
          {tabs[category]} 전체 보기 <ArrowRight className="i" />
        </Link>
      </div>
      <div className="toolbar">
        <div className="tabs" role="group" aria-label="게시판 선택">
          {(Object.keys(tabs) as Category[]).map((key) => (
            <button
              key={key}
              aria-pressed={category === key}
              onClick={() => {
                change(key)
                setStatus('loading')
                search('')
              }}
            >
              {tabs[key]}
            </button>
          ))}
        </div>
        {!login && (
          <label className="search">
            <Search className="i" />
            <input
              type="search"
              placeholder="제목 또는 내용 검색"
              aria-label="게시글 검색"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        )}
      </div>
      <div aria-live="polite">
        {login ? (
          <div className="empty">
            <Link className="soft" href={'/login?next=' + encodeURIComponent(href)}>
              로그인하고 {tabs[category]} 게시판 보기 <ArrowRight className="i" />
            </Link>
          </div>
        ) : status === 'loading' ? (
          <p className="empty">게시글을 불러오는 중입니다.</p>
        ) : status === 'failed' ? (
          <div className="empty">
            게시글을 불러오지 못했습니다.{' '}
            <button className="soft underline" onClick={() => retry(attempt + 1)}>
              다시 시도
            </button>
          </div>
        ) : !posts.length ? (
          <p className="empty">{query ? '검색 결과가 없습니다.' : '등록된 글이 없습니다.'}</p>
        ) : (
          posts.map((post) => (
            <Link className="post" key={post.id} href={href + 'detail/?id=' + post.id}>
              <span className="type">{tabs[category]}</span>
              <strong>{post.title}</strong>
              <time aria-label={(category === 'events' ? '행사 시작일 ' : '작성일 ') + post.date}>
                {post.date?.slice(0, 10).replaceAll('-', '.')}
              </time>
              <ChevronRight className="i" />
            </Link>
          ))
        )}
      </div>
    </section>
  )
}
