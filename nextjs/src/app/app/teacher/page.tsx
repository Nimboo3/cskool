import { requireRole } from '@/lib/supabase/helpers'
import { redirect } from 'next/navigation'
import WhoAmI from '@/components/WhoAmI'
import TeacherDashboard from '@/components/dashboards/TeacherDashboard'

export default async function TeacherPage() {
  const res = await requireRole('teacher')
  if (!res.ok) return redirect(res.redirect || '/app')
  return (
    <div className="p-6">
      <WhoAmI />
      <h1 className="text-2xl font-semibold">Teacher</h1>
      <p className="text-muted-foreground">Quick links will appear here (classes, attendance).</p>
      <div className="mt-6">
        <TeacherDashboard />
      </div>
    </div>
  )
}
