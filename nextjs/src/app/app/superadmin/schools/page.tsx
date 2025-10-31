import WhoAmI from '@/components/WhoAmI'
import { listSchools, createSchoolAction, setSchoolActiveAction } from '../actions'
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

type SchoolRow = Database['public']['Tables']['schools']['Row']

export default async function Page() {
  await ensureSuperadminPage()
  const schools = (await listSchools()) as SchoolRow[]

  return (
    <div className="space-y-6 p-4">
      <WhoAmI />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Schools</h1>
      </div>

      <form action={createSchoolAction} className="flex gap-2">
        <input name="name" placeholder="School name" className="border px-2 py-1 rounded" required />
        <input name="subdomain" placeholder="subdomain (optional)" className="border px-2 py-1 rounded" />
        <button className="px-3 py-1 bg-blue-600 text-white rounded">Create</button>
      </form>

      <ul className="divide-y">
  {schools.map((s: SchoolRow) => (
          <li key={s.id} className="py-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-gray-500">{s.subdomain || '—'} · {s.is_active ? 'active' : 'inactive'}</div>
            </div>
            <form action={setSchoolActiveAction}>
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="nextActive" value={(!s.is_active).toString()} />
              <button className="px-3 py-1 border rounded">
                {s.is_active ? 'Deactivate' : 'Activate'}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  )
}
