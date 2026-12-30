import RecruitCoreGate from '@/components/recruit/RecruitCoreGate'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '운영진 모집',
  description:
    'GDGoC INHA를 함께 이끌 운영진(Core)을 모집합니다. 서류와 면접 일정을 확인하고 지원하세요.',
  path: '/recruit/core/'
})

export default function RecruitCoreLayout({ children }) {
  return <RecruitCoreGate>{children}</RecruitCoreGate>
}
