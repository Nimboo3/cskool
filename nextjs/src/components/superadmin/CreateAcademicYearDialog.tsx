'use client'

import { useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface CreateAcademicYearDialogProps {
  children: React.ReactNode
}

export function CreateAcademicYearDialog({ children }: CreateAcademicYearDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    start_date: '',
    end_date: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Academic year name is required')
      return
    }

    if (!formData.start_date || !formData.end_date) {
      toast.error('Start and end dates are required')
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
        .insert({
          name: formData.name.trim(),
          start_date: formData.start_date,
          end_date: formData.end_date,
          is_active: false,
        })
        .select()
        .single()

      if (error) throw error

      toast.success('Academic year created successfully')
      setOpen(false)
      setFormData({
        name: '',
        start_date: '',
        end_date: '',
      })
      
      window.location.reload()
    } catch (error: unknown) {
      console.error('Error creating academic year:', error)
      const dbError = error as { code?: string }
      if (dbError.code === '23505') {
        toast.error('An academic year with this name already exists')
      } else {
        toast.error('Failed to create academic year')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Academic Year</DialogTitle>
            <DialogDescription>
              Add a new academic year period. Set dates and activate when ready.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">
                Academic Year Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="2024-2025"
                disabled={loading}
                required
              />
              <p className="text-xs text-muted-foreground">
                e.g., &quot;2024-2025&quot; or &quot;Spring 2024&quot;
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="start_date">
                Start Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                disabled={loading}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="end_date">
                End Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="end_date"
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
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Academic Year
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
