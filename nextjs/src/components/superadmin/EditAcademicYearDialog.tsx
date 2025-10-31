'use client'

import { useState, useEffect } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { Database } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

type AcademicYear = Database['public']['Tables']['academic_years']['Row']

interface EditAcademicYearDialogProps {
  year: AcademicYear
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditAcademicYearDialog({ year, open, onOpenChange, onSuccess }: EditAcademicYearDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: year.name,
    start_date: year.start_date,
    end_date: year.end_date,
  })

  useEffect(() => {
    setFormData({
      name: year.name,
      start_date: year.start_date,
      end_date: year.end_date,
    })
  }, [year])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Academic year name is required')
      return
    }

    if (new Date(formData.start_date) >= new Date(formData.end_date)) {
      toast.error('End date must be after start date')
      return
    }

    try {
      setLoading(true)
      const supabase = await createSPASassClient()

      const { error } = await supabase.getSupabaseClient()
        .from('academic_years')
        .update({
          name: formData.name.trim(),
          start_date: formData.start_date,
          end_date: formData.end_date,
        })
        .eq('id', year.id)

      if (error) throw error

      toast.success('Academic year updated successfully')
      onSuccess()
      onOpenChange(false)
    } catch (error: unknown) {
      console.error('Error updating academic year:', error)
      const dbError = error as { code?: string }
      if (dbError.code === '23505') {
        toast.error('An academic year with this name already exists')
      } else {
        toast.error('Failed to update academic year')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Academic Year</DialogTitle>
            <DialogDescription>
              Update the academic year information. Changes will be saved immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">
                Academic Year Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="2024-2025"
                disabled={loading}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-start_date">
                Start Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                disabled={loading}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-end_date">
                End Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                disabled={loading}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
