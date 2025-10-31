import { Suspense } from 'react'
import { RoleGate } from '../../../../components/RoleGate'
import ClassSubjectsManager from '../../../../components/school-admin/ClassSubjectsManager'

export default async function ClassSubjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Class Subjects</h1>
        <p className="text-sm text-gray-500">Offer subjects to classes for the active academic year.</p>
      </div>
      <RoleGate allow={["school_admin","superadmin"]}>
        <Suspense fallback={<div>Loading…</div>}>
          <ClassSubjectsManager />
        </Suspense>
      </RoleGate>
    </div>
  )
}
