import { ROLE_DASHBOARD_PATH, type Role } from './types/roles'
import { createSSRClient } from '@/lib/supabase/server'

export type TenantInfo = {
  schoolId: string | null
  role: Role | null
}

export function parseTenantFromHost(host?: string): string | null {
  if (!host) return null
  // Expect subdomain.tenantDomain e.g., school1.example.com
  const parts = host.split(':')[0].split('.')
  if (parts.length < 3) return null // localhost or apex domain
  const sub = parts[0]
  if (['www', 'app'].includes(sub)) return null
  return sub
}

export async function getTenantInfoServer(): Promise<TenantInfo> {
  const supabase = await createSSRClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { schoolId: null, role: null }

  type ProfileLite = { school_id: string | null; role: Role | null }
  const { data: profile } = await supabase
    .from('profiles')
    .select('school_id, role')
    .eq('id', user.id)
    .returns<ProfileLite>()
    .single()

  const prof = (profile as unknown as ProfileLite | null)
  return { schoolId: prof?.school_id ?? null, role: prof?.role ?? null }
}

export function dashboardPathForRole(role: Role | null | undefined): string | null {
  if (!role) return null
  return ROLE_DASHBOARD_PATH[role]
}
