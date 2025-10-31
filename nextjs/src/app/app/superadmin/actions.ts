"use server"

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createSSRClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types'

type Role = Database['public']['Enums']['user_role']

type RpcArgs<K extends keyof Database['public']['Functions']> =
  Database['public']['Functions'][K]['Args']

async function callRpc<K extends keyof Database['public']['Functions']>(
  supabase: unknown,
  fn: K,
  args: RpcArgs<K>
) {
  // Use a narrow, centralized any-cast to work around upstream rpc overload typing
  // while preserving strict typing for fn and args at call sites.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (supabase as any).rpc(fn as string, args)
}

async function ensureSuperadmin() {
  const supabase = await createSSRClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = (profile as { role: Role } | null)?.role
  if (role !== 'superadmin') redirect('/app')

  return supabase
}

export async function listSchools() {
  const supabase = await ensureSuperadmin()
  const schoolsTableName: keyof Database['public']['Tables'] = 'schools'
  // Temporary: cast due to SSR typing quirk for DML
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from(schoolsTableName)
    .select('id,name,subdomain,is_active,created_at,updated_at')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return data ?? []
}

export async function listProfiles(params?: { q?: string; page?: number; pageSize?: number }) {
  const supabase = await ensureSuperadmin()
  const page = Math.max(1, params?.page ?? 1)
  const size = Math.min(100, Math.max(10, params?.pageSize ?? 20))
  const from = (page - 1) * size
  const to = from + size - 1

  let query = supabase
    .from('profiles')
    .select('id,full_name,role,school_id,created_at,updated_at')
    .range(from, to)
    .order('created_at', { ascending: false })

  if (params?.q) {
    // Simple filter on full_name; email can be added later via denormalization or view
    query = query.ilike('full_name', `%${params.q}%`)
  }

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createSchoolAction(formData: FormData) {
  const name = String(formData.get('name') || '').trim()
  const subdomain = String(formData.get('subdomain') || '').trim() || null

  if (!name) return

  const supabase = await ensureSuperadmin()
  const fnCreate: keyof Database['public']['Functions'] = 'admin_create_school'
  const { error } = await callRpc(supabase, fnCreate, {
    p_name: name,
    p_subdomain: subdomain,
  })
  if (error) throw error
  revalidatePath('/app/superadmin/schools')
}

export async function setSchoolActiveAction(formData: FormData) {
  const id = String(formData.get('id') || '')
  const nextActive = String(formData.get('nextActive') || '') === 'true'
  if (!id) return

  const supabase = await ensureSuperadmin()
  const fnSetActive: keyof Database['public']['Functions'] = 'admin_set_school_active'
  const { error } = await callRpc(supabase, fnSetActive, {
    p_school_id: id,
    p_is_active: nextActive,
  })
  if (error) throw error
  revalidatePath('/app/superadmin/schools')
}

export async function updateUserRoleAction(formData: FormData) {
  const userId = String(formData.get('userId') || '')
  const role = String(formData.get('role') || '') as Role
  if (!userId || !role) return

  const supabase = await ensureSuperadmin()
  const fnUpdateRole: keyof Database['public']['Functions'] = 'admin_update_profile_role'
  const { error } = await callRpc(supabase, fnUpdateRole, {
    p_user_id: userId,
    p_new_role: role,
  })
  if (error) throw error
  revalidatePath('/app/superadmin/users')
}

export async function assignUserSchoolAction(formData: FormData) {
  const userId = String(formData.get('userId') || '')
  const schoolIdRaw = String(formData.get('school_id') || '')
  const school_id = schoolIdRaw ? schoolIdRaw : null
  if (!userId) return

  const supabase = await ensureSuperadmin()
  const fnAssignSchool: keyof Database['public']['Functions'] = 'admin_assign_user_school'
  const { error } = await callRpc(supabase, fnAssignSchool, {
    p_user_id: userId,
    p_school_id: school_id,
  })
  if (error) throw error
  revalidatePath('/app/superadmin/users')
}
