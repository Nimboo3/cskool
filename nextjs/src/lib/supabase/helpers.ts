import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Role } from '@/lib/types/roles'

export async function getServerProfile() {
  const cookieStore = await cookies()
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, profile: null }
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id, role, full_name')
    .eq('id', user.id)
    .single()
  return { user, profile }
}

export async function requireRole(roles: Role | Role[]): Promise<{ ok: boolean; redirect?: string }> {
  const wanted = Array.isArray(roles) ? roles : [roles]
  const { user, profile } = await getServerProfile()
  if (!user) return { ok: false, redirect: '/auth/login' }
  const role = profile?.role as Role | undefined
  if (!role) return { ok: false, redirect: '/app' }
  if (wanted.includes(role)) return { ok: true }
  return { ok: false, redirect: '/app' }
}
