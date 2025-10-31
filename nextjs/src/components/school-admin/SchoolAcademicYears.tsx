'use client'

import { useCallback, useEffect, useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useTenant } from '@/lib/context/TenantContext'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Plus, Edit, Trash2, CheckCircle } from 'lucide-react'

interface AcademicYear { id: string; name: string; start_date: string; end_date: string; is_active: boolean }

export default function SchoolAcademicYears() {
  const { schoolId } = useTenant()
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<AcademicYear[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<AcademicYear | null>(null)
  const [formData, setFormData] = useState({ name: '', start_date: '', end_date: '' })

  const load = useCallback(async () => {
    if (!schoolId) return
    try {
      setLoading(true)
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { data, error } = await supabase
        .from('academic_years')
        .select('id,name,start_date,end_date,is_active')
        .eq('school_id', schoolId)
        .order('start_date', { ascending: false })
      if (error) throw error
      setItems((data ?? []) as AcademicYear[])
    } catch (e: unknown) {
      toast.error((e as {message?:string}).message ?? 'Failed to load academic years')
    } finally { setLoading(false) }
  }, [schoolId])

  useEffect(() => { void load() }, [load])

  const openDialog = (item?: AcademicYear) => {
    if (item) {
      setEditingItem(item)
      setFormData({ name: item.name, start_date: item.start_date, end_date: item.end_date })
    } else {
      setEditingItem(null)
      setFormData({ name: '', start_date: '', end_date: '' })
    }
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditingItem(null)
    setFormData({ name: '', start_date: '', end_date: '' })
  }

  async function save() {
    try {
      if (!schoolId) { toast.error('Missing school context'); return }
      if (!formData.name.trim() || !formData.start_date || !formData.end_date) {
        toast.error('All fields are required')
        return
      }
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      if (editingItem) {
        const { error } = await supabase
          .from('academic_years')
          .update({ name: formData.name.trim(), start_date: formData.start_date, end_date: formData.end_date })
          .eq('id', editingItem.id)
        if (error) throw error
        toast.success('Academic year updated')
      } else {
        const { error } = await supabase
          .from('academic_years')
          .insert({ school_id: schoolId, name: formData.name.trim(), start_date: formData.start_date, end_date: formData.end_date, is_active: false })
        if (error) throw error
        toast.success('Academic year created')
      }
      closeDialog()
      await load()
    } catch (e: unknown) {
      const err = e as { message?: string }
      if (err.message?.includes('overlaps')) {
        toast.error('Date range overlaps with another active academic year')
      } else if (err.message?.includes('unique constraint')) {
        toast.error('An academic year with this name already exists')
      } else {
        toast.error(err.message ?? 'Save failed')
      }
    }
  }

  async function activate(id: string) {
    try {
      if (!schoolId) { toast.error('Missing school context'); return }
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      // Deactivate all for this school, then activate target
      const { error: e1 } = await supabase
        .from('academic_years')
        .update({ is_active: false })
        .eq('school_id', schoolId)
      if (e1) throw e1
      const { error: e2 } = await supabase
        .from('academic_years')
        .update({ is_active: true })
        .eq('id', id)
      if (e2) throw e2
      toast.success('Academic year activated')
      await load()
    } catch (e: unknown) {
      toast.error((e as {message?:string}).message ?? 'Activate failed')
    }
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Delete academic year "${name}"? This cannot be undone.`)) return
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { error } = await supabase
        .from('academic_years')
        .delete()
        .eq('id', id)
      if (error) throw error
      toast.success('Academic year deleted')
      await load()
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23503') toast.error('Cannot delete: in use by enrollments or class subjects')
      else toast.error(err.message ?? 'Delete failed')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium">Academic Years</h2>
          <p className="text-sm text-gray-500 mt-1">Manage academic years for your school. Only one can be active at a time.</p>
        </div>
        <Button onClick={() => openDialog()} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Year
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <p className="text-gray-500 mb-4">No academic years yet</p>
          <Button onClick={() => openDialog()} variant="outline" className="gap-2">
            <Plus className="h-4 w-4" />
            Create your first academic year
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {items.map(it => (
                <tr key={it.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{it.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{it.start_date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{it.end_date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {it.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                        <CheckCircle className="h-3 w-3" />
                        Active
                      </span>
                    ) : (
                      <Button 
                        onClick={() => activate(it.id)} 
                        variant="outline" 
                        size="sm"
                        className="text-xs"
                      >
                        Set Active
                      </Button>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <Button onClick={() => openDialog(it)} variant="ghost" size="sm" className="gap-1">
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button 
                      onClick={() => remove(it.id, it.name)} 
                      variant="ghost" 
                      size="sm"
                      className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Academic Year' : 'Create Academic Year'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update the details below.' : 'Enter the details for the new academic year.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input 
                id="name"
                placeholder="e.g., 2024-2025"
                value={formData.name}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input 
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={e => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input 
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={e => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={save}>{editingItem ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
