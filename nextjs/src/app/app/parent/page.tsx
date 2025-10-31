import { requireRole } from '@/lib/supabase/helpers'
import { redirect } from 'next/navigation'
import WhoAmI from '@/components/WhoAmI'
import ParentDashboard from '@/components/dashboards/ParentDashboard'

export default async function ParentPage() {
  const res = await requireRole('parent')
  if (!res.ok) return redirect(res.redirect || '/app')
  return (
    <div className="p-6">
      <WhoAmI />
      <h1 className="text-2xl font-semibold">Parent</h1>
      <p className="text-muted-foreground">View your children’s info and announcements.</p>
      <div className="mt-6">
        <ParentDashboard />
      </div>
    </div>
  )
}
