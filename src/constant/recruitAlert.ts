import type { RecruitAlertType } from '@/types/recruitAlert'
import type { RecruitPrivacyRow } from '@/types/recruitForm'

export const RECRUIT_ALERT_PATH = '/recruit/member/alert/'

type RecruitAlertCopy = {
  /** 운영 화면에서 쓰는 이름 */
  label: string
  /** 운영 화면에서 언제 누구에게 보이는지 */
  exposure: string
  /** 지원 페이지 Member 칸의 안내와 링크 */
  prompt: string
  linkLabel: string
  /** 신청 화면 */
  title: string
  description: string
  agreement: string
  privacy: RecruitPrivacyRow
}

/** 알림 종류마다 다른 문구. 지금 어느 알림을 받을지는 서버가 정한다. */
export const RECRUIT_ALERT_COPY: Record<RecruitAlertType, RecruitAlertCopy> = {
  RECRUITMENT_OPEN: {
    label: '모집 시작 알림',
    exposure: '모집 기간이 아닐 때 누구에게나 보입니다.',
    prompt: '모집이 시작되면 메일로 알려드려요. 신입생·재학생 모두 신청할 수 있습니다.',
    linkLabel: '알림 받기',
    title: '모집 시작 알림 신청',
    description: '부원 모집이 시작되면 메일로 알려드립니다. 신입생과 재학생 모두 신청할 수 있어요.',
    agreement: '모집 시작 알림 메일 수신에 동의합니다.',
    privacy: {
      category: '모집 시작 알림 신청',
      purposes: ['부원 모집 일정 안내'],
      fields: '이름, 휴대전화번호, 이메일',
      retention: '신청한 학기의 모집 종료 시까지 (또는 동의 철회 시)'
    }
  },
  STUDENT_ID_ISSUED: {
    label: '학번 발급 알림',
    exposure: '모집 중일 때 아직 학번이 없는 신입생을 위해 보입니다.',
    prompt: '아직 학번이 없는 신입생인가요? 지원할 수 있을 때 메일로 알려드려요.',
    linkLabel: '신입생 알림 받기',
    title: '신입생 지원 알림 신청',
    description:
      '신입생은 학번 발급 이후 지원이 가능해요. 정보를 남겨주시면 지원 가능 시점에 안내드립니다.',
    agreement: '신입생 지원 알림 메일 수신에 동의합니다.',
    privacy: {
      category: '신입생 지원 알림 신청',
      purposes: ['신입생 지원 일정 안내', '지원 가능 시점 알림 전달'],
      fields: '이름, 휴대전화번호, 이메일',
      retention: '신입생 지원 기간 종료 시까지 (또는 동의 철회 시)'
    }
  }
}
