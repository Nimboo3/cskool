import { Suspense } from 'react'
import { RoleGate } from '@/components/RoleGate'
import SectionsDataTable from '../../../../components/school-admin/SectionsDataTable'

export default async function SectionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sections</h1>
        <p className="text-sm text-gray-500">Manage sections (A/B/C) for each class.</p>
      </div>
      <RoleGate allow={["school_admin","superadmin"]}>
        <Suspense fallback={<div>Loading…</div>}>
          <SectionsDataTable />
        </Suspense>
      </RoleGate>
    </div>
  )
}
