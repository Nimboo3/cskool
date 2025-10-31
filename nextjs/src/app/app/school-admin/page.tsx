import { requireRole } from '@/lib/supabase/helpers'
import { redirect } from 'next/navigation'
import WhoAmI from '@/components/WhoAmI'

export default async function SchoolAdminPage() {
  const res = await requireRole('school_admin')
  if (!res.ok) return redirect(res.redirect || '/app')
  return (
    <div className="p-6">
      <WhoAmI />
      <h1 className="text-2xl font-semibold">School Admin</h1>
      <p className="text-muted-foreground">Manage your school data (students, teachers, classes).</p>
    </div>
  )
}
