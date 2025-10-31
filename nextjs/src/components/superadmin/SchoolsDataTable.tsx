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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MoreHorizontal, Pencil, Power, PowerOff, Trash2 } from 'lucide-react'
import { EditSchoolDialog } from './EditSchoolDialog'
import { DeleteSchoolDialog } from './DeleteSchoolDialog'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

type School = Database['public']['Tables']['schools']['Row']

export function SchoolsDataTable() {
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [editingSchool, setEditingSchool] = useState<School | null>(null)
  const [deletingSchool, setDeletingSchool] = useState<School | null>(null)
  const [supabase, setSupabase] = useState<SassClient | null>(null)

  useEffect(() => {
    const initSupabase = async () => {
      const client = await createSPASassClient()
      setSupabase(client)
    }
    initSupabase()
  }, [])

  const fetchSchools = async () => {
    if (!supabase) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase.getSupabaseClient()
        .from('schools')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setSchools(data || [])
    } catch (error) {
      console.error('Error fetching schools:', error)
      toast.error('Failed to load schools')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (supabase) {
      fetchSchools()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase])

  const handleToggleStatus = async (school: School) => {
    if (!supabase) return
    
    try {
      const newStatus = school.status === 'active' ? 'suspended' : 'active'
      
      const { error } = await supabase.getSupabaseClient()
        .from('schools')
        .update({ status: newStatus })
        .eq('id', school.id)

      if (error) throw error

      toast.success(`School ${newStatus === 'active' ? 'activated' : 'suspended'} successfully`)
      fetchSchools()
    } catch (error) {
      console.error('Error toggling school status:', error)
      toast.error('Failed to update school status')
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500">Active</Badge>
      case 'suspended':
        return <Badge variant="destructive">Suspended</Badge>
      case 'inactive':
        return <Badge variant="secondary">Inactive</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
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

  if (schools.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-muted/50">
        <h3 className="text-lg font-semibold mb-2">No schools found</h3>
        <p className="text-muted-foreground mb-4">
          Get started by creating your first school
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>School Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schools.map((school) => (
              <TableRow key={school.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    {school.logo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={school.logo_url}
                        alt={school.name}
                        className="h-8 w-8 rounded object-cover"
                      />
                    )}
                    <div>
                      <div className="font-semibold">{school.name}</div>
                      {school.address && (
                        <div className="text-xs text-muted-foreground">
                          {school.address}
                        </div>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <code className="text-xs bg-muted px-2 py-1 rounded">
                    {school.code}
                  </code>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {school.email && (
                      <div className="text-muted-foreground">{school.email}</div>
                    )}
                    {school.phone && (
                      <div className="text-muted-foreground">{school.phone}</div>
                    )}
                    {!school.email && !school.phone && (
                      <span className="text-muted-foreground/50">Not provided</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(school.status)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(school.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setEditingSchool(school)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleStatus(school)}>
                        {school.status === 'active' ? (
                          <>
                            <PowerOff className="mr-2 h-4 w-4" />
                            Suspend School
                          </>
                        ) : (
                          <>
                            <Power className="mr-2 h-4 w-4" />
                            Activate School
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeletingSchool(school)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete School
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingSchool && (
        <EditSchoolDialog
          school={editingSchool}
          open={!!editingSchool}
          onOpenChange={(open: boolean) => !open && setEditingSchool(null)}
          onSuccess={fetchSchools}
        />
      )}

      {deletingSchool && (
        <DeleteSchoolDialog
          school={deletingSchool}
          open={!!deletingSchool}
          onOpenChange={(open: boolean) => !open && setDeletingSchool(null)}
          onSuccess={fetchSchools}
        />
      )}
    </>
  )
}
