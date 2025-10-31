import WhoAmI from '@/components/WhoAmI'
import { listProfiles, listSchools, updateUserRoleAction, assignUserSchoolAction } from '../actions'
import { createSSRClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Database } from '@/lib/types'

async function ensureSuperadminPage() {
  const supabase = await createSSRClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if ((profile as { role?: string } | null)?.role !== 'superadmin') redirect('/app')
}

type ProfileRow = Database['public']['Tables']['profiles']['Row']
type SchoolRow = Database['public']['Tables']['schools']['Row']

export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  await ensureSuperadminPage()
  const [profiles, schools] = await Promise.all([
    listProfiles({ q: searchParams?.q }),
    listSchools(),
  ]) as [ProfileRow[], SchoolRow[]]
  const roles = ['superadmin','school_admin','teacher','parent'] as const

  return (
    <div className="space-y-6 p-4">
      <WhoAmI />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users</h1>
      </div>

      <form className="mb-2">
        <input name="q" defaultValue={searchParams?.q || ''} placeholder="Search by name" className="border px-2 py-1 rounded" />
        <button className="ml-2 px-3 py-1 border rounded">Search</button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-[700px] text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2 pr-4">Profile ID</th>
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">School</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p: ProfileRow) => (
              <tr key={p.id} className="border-b">
                <td className="py-2 pr-4 font-mono text-xs">{p.id}</td>
                <td className="py-2 pr-4">{p.full_name ?? '—'}</td>
                <td className="py-2 pr-4">
                  <form action={updateUserRoleAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={p.id} />
                    <select name="role" defaultValue={p.role} className="border px-2 py-1 rounded">
                      {roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button className="px-2 py-1 border rounded">Save</button>
                  </form>
                </td>
                <td className="py-2 pr-4">
                  <form action={assignUserSchoolAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={p.id} />
                    <select name="school_id" defaultValue={p.school_id ?? ''} className="border px-2 py-1 rounded">
                      <option value="">(none)</option>
                      {schools.map((s: SchoolRow) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <button className="px-2 py-1 border rounded">Save</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
