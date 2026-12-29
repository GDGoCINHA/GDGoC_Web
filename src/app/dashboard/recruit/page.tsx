import { Suspense } from 'react'

import RecruitAdmin from '@/components/admin/recruit/RecruitAdmin'
import Loader from '@/components/ui/common/Loader'

export default function RecruitAdminPage() {
  return (
    <Suspense fallback={<Loader />}>
      <RecruitAdmin />
    </Suspense>
  )
}
