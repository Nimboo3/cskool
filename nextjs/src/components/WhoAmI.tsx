import { createSSRClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'

export default async function WhoAmI() {
  const supabase = await createSSRClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  type ProfileLite = { role: string | null; school_id: string | null }
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, school_id')
    .eq('id', user.id)
    .maybeSingle()

  const p = (profile as ProfileLite | null)
  const schoolId = p?.school_id ?? null
  const role = p?.role ?? null

  let schoolName: string | null = null
  if (schoolId) {
    type SchoolLite = { name: string | null }
    const { data: school } = await supabase
      .from('schools')
      .select('name')
      .eq('id', schoolId)
      .maybeSingle()
    const s = (school as SchoolLite | null)
    schoolName = s?.name ?? null
  }

  return (
    <Card className="mb-4 p-4 text-sm">
      <div className="flex flex-col gap-1">
        <div><span className="text-muted-foreground">User:</span> {user.email}</div>
        <div><span className="text-muted-foreground">Role:</span> {role ?? 'unknown'}</div>
        <div><span className="text-muted-foreground">School:</span> {schoolName ?? (schoolId ?? 'none')}</div>
      </div>
    </Card>
  )
}
