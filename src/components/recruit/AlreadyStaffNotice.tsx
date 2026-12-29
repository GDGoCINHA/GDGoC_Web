import { RecruitNotice } from '@/components/recruit/RecruitNotice'

/** 이미 운영진인 사람에게 지원 폼 대신 보여준다. 운영진 모집과 부원 모집이 함께 쓴다. */
export default function AlreadyStaffNotice() {
  return (
    <RecruitNotice
      title="이미 운영진입니다"
      message="현재 운영진으로 활동 중이라 지원서를 낼 수 없습니다. 활동 정보는 내 정보에서 확인해 주세요."
      action={{ label: '내 정보 보기', href: '/profile/' }}
    />
  )
}
