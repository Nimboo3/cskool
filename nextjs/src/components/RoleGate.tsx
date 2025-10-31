'use client'

import React from 'react'
import { hasAtLeastRole, type Role } from '@/lib/types/roles'
import { useTenant } from '@/lib/context/TenantContext'

type Props = {
  allow: Role | Role[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function RoleGate({ allow, children, fallback = null }: Props) {
  const { role, loading } = useTenant()
  const allowed = Array.isArray(allow) ? allow : [allow]

  if (loading) return null
  if (!role) return <>{fallback}</>
  if (allowed.includes(role)) return <>{children}</>
  // also support privilege threshold e.g., hasAtLeastRole
  if (allowed.some(r => hasAtLeastRole(role, r))) return <>{children}</>
  return <>{fallback}</>
}
