import { Suspense } from 'react'
import { RoleGate } from '@/components/RoleGate'
import AssignTeachers from '@/components/school-admin/AssignTeachers'

export default async function AssignTeachersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Assign Teachers</h1>
        <p className="text-sm text-gray-500">Assign teachers to section subjects for the active academic year.</p>
      </div>
      <RoleGate allow={["school_admin","superadmin"]}>
        <Suspense fallback={<div>Loading…</div>}>
          <AssignTeachers />
        </Suspense>
      </RoleGate>
    </div>
  )
}
