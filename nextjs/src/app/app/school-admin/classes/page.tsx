import { Suspense } from 'react'
import { RoleGate } from '@/components/RoleGate'
import ClassesDataTable from '@/components/school-admin/ClassesDataTable'
import { PageHeader } from '@/components/PageHeader'

export default async function ClassesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes"
        description="Manage grades for your school (Grades 1–12)"
        breadcrumbs={[
          { label: 'Dashboard', href: '/app' },
          { label: 'School Admin', href: '/app/school-admin/academic-years' },
          { label: 'Classes' }
        ]}
      />
      <RoleGate allow={["school_admin","superadmin"]}>
        <Suspense fallback={
          <div className="card-soft p-12">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
              <p className="text-secondary-600 font-medium">Loading...</p>
            </div>
          </div>
        }>
          <ClassesDataTable />
        </Suspense>
      </RoleGate>
    </div>
  )
}
