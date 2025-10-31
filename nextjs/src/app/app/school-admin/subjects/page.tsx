import { Suspense } from 'react'
import { RoleGate } from '@/components/RoleGate'
import SubjectsDataTable from '../../../../components/school-admin/SubjectsDataTable'

export default async function SubjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subjects</h1>
  <p className="text-sm text-gray-500">Manage your school&apos;s subject catalog.</p>
      </div>
      <RoleGate allow={["school_admin","superadmin"]}>
        <Suspense fallback={<div>Loading…</div>}>
          <SubjectsDataTable />
        </Suspense>
      </RoleGate>
    </div>
  )
}
