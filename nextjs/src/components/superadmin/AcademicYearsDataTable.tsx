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
import { MoreHorizontal, Pencil, Power, Trash2 } from 'lucide-react'
import { EditAcademicYearDialog } from './EditAcademicYearDialog'
import { DeleteAcademicYearDialog } from './DeleteAcademicYearDialog'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

type AcademicYear = Database['public']['Tables']['academic_years']['Row']

export function AcademicYearsDataTable() {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [loading, setLoading] = useState(true)
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null)
  const [deletingYear, setDeletingYear] = useState<AcademicYear | null>(null)
  const [supabase, setSupabase] = useState<SassClient | null>(null)

  useEffect(() => {
    const initSupabase = async () => {
      const client = await createSPASassClient()
      setSupabase(client)
    }
    initSupabase()
  }, [])

  const fetchAcademicYears = async () => {
    if (!supabase) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase.getSupabaseClient()
        .from('academic_years')
        .select('*')
        .order('start_date', { ascending: false })

      if (error) throw error
      setAcademicYears(data || [])
    } catch (error) {
      console.error('Error fetching academic years:', error)
      toast.error('Failed to load academic years')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (supabase) {
      fetchAcademicYears()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase])

  const handleToggleActive = async (year: AcademicYear) => {
    if (!supabase) return
    
    try {
      const { error } = await supabase.getSupabaseClient()
        .from('academic_years')
        .update({ is_active: !year.is_active })
        .eq('id', year.id)

      if (error) throw error

      toast.success(`Academic year ${year.is_active ? 'deactivated' : 'activated'} successfully`)
      fetchAcademicYears()
    } catch (error) {
      console.error('Error toggling academic year:', error)
      toast.error('Failed to update academic year')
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

  if (academicYears.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-muted/50">
        <h3 className="text-lg font-semibold mb-2">No academic years found</h3>
        <p className="text-muted-foreground mb-4">
          Get started by creating your first academic year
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
              <TableHead>Academic Year</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {academicYears.map((year) => (
              <TableRow key={year.id}>
                <TableCell className="font-medium">{year.name}</TableCell>
                <TableCell>{new Date(year.start_date).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(year.end_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  {year.is_active ? (
                    <Badge variant="default" className="bg-green-500">Active</Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(year.created_at).toLocaleDateString()}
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
                      <DropdownMenuItem onClick={() => setEditingYear(year)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleActive(year)}>
                        <Power className="mr-2 h-4 w-4" />
                        {year.is_active ? 'Deactivate' : 'Activate'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeletingYear(year)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Year
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingYear && (
        <EditAcademicYearDialog
          year={editingYear}
          open={!!editingYear}
          onOpenChange={(open: boolean) => !open && setEditingYear(null)}
          onSuccess={fetchAcademicYears}
        />
      )}

      {deletingYear && (
        <DeleteAcademicYearDialog
          year={deletingYear}
          open={!!deletingYear}
          onOpenChange={(open: boolean) => !open && setDeletingYear(null)}
          onSuccess={fetchAcademicYears}
        />
      )}
    </>
  )
}
