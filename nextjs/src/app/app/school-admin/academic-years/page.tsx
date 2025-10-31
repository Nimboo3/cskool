import { Suspense } from 'react'
import { RoleGate } from '../../../../components/RoleGate'
import SchoolAcademicYears from '../../../../components/school-admin/SchoolAcademicYears'

export default async function AcademicYearsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Academic Years</h1>
        <p className="text-sm text-gray-500">Manage academic years for your school; only one can be active at a time.</p>
      </div>
      <RoleGate allow={["school_admin","superadmin"]}>
        <Suspense fallback={<div>Loading…</div>}>
          <SchoolAcademicYears />
        </Suspense>
      </RoleGate>
    </div>
  )
}
