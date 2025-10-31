import { requireRole } from '@/lib/supabase/helpers'
import { AcademicYearsDataTable } from '@/components/superadmin/AcademicYearsDataTable'
import { CreateAcademicYearDialog } from '@/components/superadmin/CreateAcademicYearDialog'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default async function AcademicYearsPage() {
  // Ensure only superadmins can access
  await requireRole('superadmin')

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Years</h1>
          <p className="text-muted-foreground mt-2">
            Manage academic year periods. Only one academic year can be active at a time.
          </p>
        </div>
        <CreateAcademicYearDialog>
          <Button size="lg">
            <Plus className="mr-2 h-5 w-5" />
            Add Academic Year
          </Button>
        </CreateAcademicYearDialog>
      </div>

      <AcademicYearsDataTable />
    </div>
  )
}
