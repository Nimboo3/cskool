import { requireRole } from '@/lib/supabase/helpers'
import { redirect } from 'next/navigation'
import WhoAmI from '@/components/WhoAmI'
import AdminDashboard from '@/components/dashboards/AdminDashboard'

export default async function AdminPage() {
  const res = await requireRole('school_admin')
  if (!res.ok) return redirect(res.redirect || '/app')
  return (
    <div className="p-6">
      <WhoAmI />
      <h1 className="text-2xl font-semibold">Admin</h1>
      <p className="text-muted-foreground">Overview of schools, teachers, and parents.</p>
      <div className="mt-6">
        <AdminDashboard />
      </div>
    </div>
  )
}
