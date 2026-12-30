import type { GdgMenuLink } from '@/components/ui/design-system/GdgSiteNav.types'
import type { TeamValue, UserRoleValue } from '@/types/profile'
import { CORE_APPLICATION_MIN_ROLE } from '@/utils/auth/role'

export type AdminScreen = {
  /** 탭과 대시보드 첫 화면이 같이 쓰는 이름. */
  label: string
  href: string
  description: string
  minRole: UserRoleValue
  /**
   * `minRole` 에 못 미쳐도 이 팀의 CORE 이상이면 볼 수 있다. 서버 @Authorize 의 팀 조건과 같게 맞춘다 —
   * 어긋나면 눌러도 403 인 메뉴가 뜨거나, 쓸 수 있는 화면이 숨는다.
   */
  teams?: NonNullable<TeamValue>[]
  /** 같은 화면이 열리는 다른 주소. */
  aliases?: string[]
  /** 이름과 설명에 없지만 검색에 걸려야 하는 말. */
  keywords?: string[]
}

export type AdminTopic = {
  id: string
  label: string
  note: string
  screens: AdminScreen[]
  /** 탭은 없지만 이 주제에 속하는 하위 주소. */
  relatedPaths?: string[]
}

/**
 * 운영진 대시보드의 주제와 화면. 2단 탭과 대시보드 첫 화면이 함께 읽고, 적힌 순서가 화면 순서다.
 *
 * 화면을 늘릴 때는 여기에 한 줄 더한다. 얼마나 자주 쓰는지가 아니라 무엇을 다루는지로 주제를 고른다.
 */
export const ADMIN_TOPICS: AdminTopic[] = [
  {
    id: 'recruit',
    label: '모집',
    note: '모집을 열고 지원서를 심사합니다',
    screens: [
      {
        label: '모집 관리',
        href: '/dashboard/recruit/',
        description: '모집 일정과 차수, 지원서 질문, 회비·면접 안내를 수정합니다.',
        minRole: 'LEAD'
      },
      {
        label: 'Core 지원서',
        href: '/dashboard/core/application/',
        description: '코어 지원서를 열람하고 합격/불합격을 처리합니다.',
        minRole: CORE_APPLICATION_MIN_ROLE,
        aliases: ['/dashboard/core-applications/']
      },
      {
        label: 'Member 지원서',
        href: '/dashboard/member/application/',
        description: '부원 지원서를 낸 사람별로 답변을 열람합니다.',
        minRole: 'CORE',
        keywords: ['멤버', '부원']
      },
      {
        label: '모집 알림',
        href: '/dashboard/recruit-alert/',
        description: '모집 알림 신청을 여닫고, 신청자를 관리하고, 안내 메일을 보냅니다.',
        minRole: 'CORE',
        keywords: ['메일', '신입생', '학번']
      }
    ]
  },
  {
    id: 'member',
    label: '멤버',
    note: '부원과 운영진을 관리합니다',
    screens: [
      {
        label: 'Users',
        href: '/dashboard/users/',
        description: '유저 권한, 팀, 계정 상태를 확인하고 수정합니다.',
        minRole: 'CORE'
      },
      {
        label: 'Members',
        href: '/dashboard/members/',
        description: '멤버 명단·지원서와 회비 납부 상태를 확인합니다.',
        minRole: 'CORE'
      },
      {
        label: 'Core 출석',
        href: '/dashboard/core/attendance/',
        description: '코어 출석 현황을 조회하고 lead 이상은 출석을 기록합니다.',
        minRole: 'CORE'
      },
      {
        label: '학기 관리',
        href: '/dashboard/semesters/',
        description: '지난 학기 명단을 조회하고, ORGANIZER 이상은 새 학기로 전환합니다.',
        minRole: 'CORE',
        keywords: ['학기 전환', '보관']
      }
    ]
  },
  {
    id: 'club',
    label: '소모임',
    note: '팀 활동과 완주를 확인합니다',
    screens: [
      {
        label: '소모임 현황',
        href: '/dashboard/club/',
        description: '팀별 인원, 주차 충족, 경고를 보고 완주를 확정합니다.',
        minRole: 'CORE'
      },
      {
        label: '인증 검토',
        href: '/dashboard/club/review/',
        description: '활동 기록을 인증 완료하거나 보완 요청합니다.',
        minRole: 'CORE'
      },
      {
        label: '개설 승인 · 기수',
        href: '/dashboard/club/leaders/',
        description: '새 소모임 개설을 승인·반려하고 기수별 참석 비율을 관리합니다.',
        minRole: 'CORE'
      }
    ]
  },
  {
    id: 'event',
    label: '행사',
    note: '행사 신청과 결과를 다룹니다',
    screens: [
      {
        label: '홈커밍 신청',
        href: '/dashboard/homecoming/',
        description: '2026 홈커밍데이 신청을 집계·수정·취소하고 명찰 CSV 를 내려받습니다.',
        minRole: 'ORGANIZER',
        teams: ['HR']
      },
      {
        label: 'MBTI',
        href: '/dashboard/mbti/',
        description: 'MBTI 결과 조회와 팀 매칭을 진행합니다.',
        minRole: 'CORE'
      },
      {
        label: 'Bingo',
        href: '/dashboard/bingo/',
        description: '대시보드 안에서 팀별 빙고 체크를 수정합니다.',
        minRole: 'CORE'
      },
      {
        label: '8bit 순위표',
        href: '/dashboard/8bit/',
        description: '8bit 게임 점수 전체 컬럼을 순위표 형태로 조회합니다.',
        minRole: 'CORE'
      }
    ],
    // 신청 폼·신청자 화면은 행사 글마다 하나씩이라 탭이 없다. 행사게시판의 글에서 들어온다.
    relatedPaths: ['/dashboard/events/']
  },
  {
    id: 'site',
    label: '사이트',
    note: '외부에 보이는 화면과 운영 기록을 봅니다',
    screens: [
      {
        label: '온보딩 관리',
        href: '/dashboard/landing/',
        description: '온보딩 화면의 문구와 사진을 수정하고 발행합니다.',
        minRole: 'LEAD'
      },
      {
        label: '감사 로그',
        href: '/dashboard/audit/',
        description: '운영진이 언제 무엇을 바꾸고 열람했는지 확인합니다.',
        minRole: 'LEAD'
      }
    ]
  }
]

export const ADMIN_HOME_MENU: GdgMenuLink = { label: '홈', url: '/dashboard/' }

/** 대시보드 헤더의 바깥 화면 링크. 한 화면에만 필요한 링크는 그 화면의 제목 줄에 둔다. */
export const ADMIN_HEADER_MENUS: GdgMenuLink[] = [
  { label: '메인 화면', url: '/' },
  { label: '게시판', url: '/board/events/' }
]

/** 화면 전체를 쓰느라 헤더와 탭을 그리지 않는 주소 (행사장에 띄우는 QR). */
export const ADMIN_BARE_PATHS = ['/dashboard/events/checkin/']
