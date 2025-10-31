'use client'

import { useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { Database } from '@/lib/types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

type AcademicYear = Database['public']['Tables']['academic_years']['Row']

interface DeleteAcademicYearDialogProps {
  year: AcademicYear
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function DeleteAcademicYearDialog({ year, open, onOpenChange, onSuccess }: DeleteAcademicYearDialogProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    try {
      setLoading(true)
      const supabase = await createSPASassClient()

      const { error } = await supabase.getSupabaseClient()
        .from('academic_years')
        .delete()
        .eq('id', year.id)

      if (error) throw error

      toast.success('Academic year deleted successfully')
      onSuccess()
      onOpenChange(false)
    } catch (error: unknown) {
      console.error('Error deleting academic year:', error)
      const dbError = error as { code?: string }
      if (dbError.code === '23503') {
        toast.error('Cannot delete academic year: It has associated data (classes, enrollments, etc.)')
      } else {
        toast.error('Failed to delete academic year')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the academic year <strong>{year.name}</strong>.
            This action cannot be undone and will remove all associated data including
            class assignments, student enrollments, and subject enrollments.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete Academic Year
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
