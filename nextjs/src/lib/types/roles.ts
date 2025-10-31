// Shared role types and helpers for multi-tenant routing/guards

export type Role = 'superadmin' | 'school_admin' | 'teacher' | 'parent'

export const ALL_ROLES: Role[] = ['superadmin', 'school_admin', 'teacher', 'parent']

// Higher index => higher privilege
export const ROLE_ORDER: Record<Role, number> = {
  parent: 0,
  teacher: 1,
  school_admin: 2,
  superadmin: 3,
}

export function hasAtLeastRole(actual: Role | null | undefined, required: Role): boolean {
  if (!actual) return false
  return ROLE_ORDER[actual] >= ROLE_ORDER[required]
}

export const ROLE_DASHBOARD_PATH: Record<Role, string> = {
  superadmin: '/app/superadmin',
  school_admin: '/app/school-admin',
  teacher: '/app/teacher',
  parent: '/app/parent',
}
