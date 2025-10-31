'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { type Role } from '@/lib/types/roles'
import { createSPAClient } from '@/lib/supabase/client'

type TenantState = {
  schoolId: string | null
  role: Role | null
  loading: boolean
}

const TenantContext = createContext<TenantState>({ schoolId: null, role: null, loading: true })

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TenantState>({ schoolId: null, role: null, loading: true })

  useEffect(() => {
    const load = async () => {
      try {
        const client = createSPAClient()
        const { data: { user } } = await client.auth.getUser()
        if (!user) {
          setState({ schoolId: null, role: null, loading: false })
          return
        }
        const { data } = await client
          .from('profiles')
          .select('school_id, role')
          .eq('id', user.id)
          .single()
        setState({ schoolId: (data as any)?.school_id ?? null, role: (data as any)?.role ?? null, loading: false })
      } catch (e) {
        setState({ schoolId: null, role: null, loading: false })
      }
    }
    load()
  }, [])

  return <TenantContext.Provider value={state}>{children}</TenantContext.Provider>
}

export function useTenant() {
  return useContext(TenantContext)
}
