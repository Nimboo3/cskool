'use client'

import { useState, useEffect } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { SassClient } from '@/lib/supabase/unified'
import { Database } from '@/lib/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

type Profile = Database['public']['Tables']['profiles']['Row']
type School = Database['public']['Tables']['schools']['Row']

export function UsersDataTable() {
  const [users, setUsers] = useState<(Profile & { email?: string, school_name?: string })[]>([])
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [supabase, setSupabase] = useState<SassClient | null>(null)

  useEffect(() => {
    const initSupabase = async () => {
      const client = await createSPASassClient()
      setSupabase(client)
    }
    initSupabase()
  }, [])

  const fetchData = async () => {
    if (!supabase) return
    
    try {
      setLoading(true)
      
      // Fetch profiles
      const { data: profilesData, error: profilesError } = await supabase.getSupabaseClient()
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (profilesError) throw profilesError

      // Fetch schools for dropdown
      const { data: schoolsData, error: schoolsError } = await supabase.getSupabaseClient()
        .from('schools')
        .select('*')
        .order('name')

      if (schoolsError) throw schoolsError

      // Fetch user emails from auth.users (using RPC or join if available)
      const { data: { users: authUsers } } = await supabase.getSupabaseClient()
        .auth.admin.listUsers()

      // Merge data
      const usersWithDetails = profilesData?.map(profile => {
        const authUser = authUsers?.find(u => u.id === profile.id)
        const school = schoolsData?.find(s => s.id === profile.school_id)
        return {
          ...profile,
          email: authUser?.email,
          school_name: school?.name,
        }
      }) || []

      setUsers(usersWithDetails)
      setSchools(schoolsData || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (supabase) {
      fetchData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase])

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!supabase) return
    
    try {
      const { error } = await supabase.getSupabaseClient()
        .from('profiles')
        .update({ role: newRole as 'superadmin' | 'school_admin' | 'teacher' | 'parent' })
        .eq('id', userId)

      if (error) throw error

      toast.success('User role updated successfully')
      fetchData()
    } catch (error) {
      console.error('Error updating role:', error)
      toast.error('Failed to update user role')
    }
  }

  const handleSchoolChange = async (userId: string, schoolId: string | null) => {
    if (!supabase) return
    
    try {
      const { error } = await supabase.getSupabaseClient()
        .from('profiles')
        .update({ school_id: schoolId })
        .eq('id', userId)

      if (error) throw error

      toast.success('User school assignment updated')
      fetchData()
    } catch (error) {
      console.error('Error updating school:', error)
      toast.error('Failed to update school assignment')
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'superadmin':
        return <Badge variant="default" className="bg-purple-500">Superadmin</Badge>
      case 'school_admin':
        return <Badge variant="default" className="bg-blue-500">School Admin</Badge>
      case 'teacher':
        return <Badge variant="default" className="bg-green-500">Teacher</Badge>
      case 'parent':
        return <Badge variant="secondary">Parent</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-muted/50">
        <h3 className="text-lg font-semibold mb-2">No users found</h3>
        <p className="text-muted-foreground">
          Users will appear here once they register
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>School</TableHead>
            <TableHead>Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                {user.full_name || 'Not set'}
              </TableCell>
              <TableCell>{user.email || 'N/A'}</TableCell>
              <TableCell>
                <Select
                  value={user.role}
                  onValueChange={(value: string) => handleRoleChange(user.id, value)}
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue>{getRoleBadge(user.role)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parent">Parent</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                    <SelectItem value="school_admin">School Admin</SelectItem>
                    <SelectItem value="superadmin">Superadmin</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                <Select
                  value={user.school_id || 'none'}
                  onValueChange={(value: string) => handleSchoolChange(user.id, value === 'none' ? null : value)}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue>
                      {user.school_name || 'No school'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No school</SelectItem>
                    {schools.map((school) => (
                      <SelectItem key={school.id} value={school.id}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(user.created_at).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
