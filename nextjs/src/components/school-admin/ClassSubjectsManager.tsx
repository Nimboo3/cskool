'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useTenant } from '@/lib/context/TenantContext'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ActiveAYBanner } from './ActiveAYBanner'
import { Plus, Edit, Trash2, BookCheck } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface ClassItem { id: string; name: string; grade_level: number }
interface SubjectItem { id: string; name: string; code: string }
interface ClassSubject { id: string; class_id: string; subject_id: string; is_elective: boolean; elective_capacity: number|null; subject?: SubjectItem }

export default function ClassSubjectsManager() {
  const { schoolId } = useTenant()
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [subjects, setSubjects] = useState<SubjectItem[]>([])
  const [selectedClass, setSelectedClass] = useState<string>('')
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([])
  const [loading, setLoading] = useState(true)
  const [activeAyId, setActiveAyId] = useState<string|undefined>()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ClassSubject | null>(null)
  const [formData, setFormData] = useState({ subject_id: '', is_elective: false, elective_capacity: '' })

  const load = useCallback(async () => {
    if (!schoolId) return
    try {
      setLoading(true)
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const [cls, subs] = await Promise.all([
        supabase.from('classes').select('id,name,grade_level').order('grade_level', { ascending: true }),
        supabase.from('subjects').select('id,name,code').order('name', { ascending: true }),
      ])
      if (cls.error) throw cls.error
      if (subs.error) throw subs.error
      setClasses(cls.data as ClassItem[])
      setSubjects(subs.data as SubjectItem[])
      // fetch active AY via RPC
      const rpcRes = await supabase.rpc('get_current_academic_year_id', { p_school_id: schoolId as unknown as never }) as unknown as { data: string|null; error: { message?: string }|null }
      const ayData = rpcRes.data
      const ayErr = rpcRes.error
      if (ayErr) throw ayErr
      setActiveAyId(ayData ?? undefined)
    } catch (e: unknown) {
      toast.error((e as {message?:string}).message ?? 'Failed to load data')
    } finally { setLoading(false) }
  }, [schoolId])

  useEffect(() => { void load() }, [load])

  const canManage = useMemo(() => Boolean(activeAyId), [activeAyId])

  const loadClassSubjects = useCallback(async () => {
    if (!selectedClass || !activeAyId) { setClassSubjects([]); return }
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { data, error } = await supabase
        .from('class_subjects')
        .select('id,class_id,subject_id,is_elective,elective_capacity,subjects:subject_id(id,name,code)')
        .eq('class_id', selectedClass)
        .eq('academic_year_id', activeAyId)
        .order('created_at', { ascending: true })
      if (error) throw error
      type Row = { id: string; class_id: string; subject_id: string; is_elective: boolean; elective_capacity: number|null; subjects: SubjectItem }
      const rows = (data ?? []).map((r: Row) => ({ id: r.id, class_id: r.class_id, subject_id: r.subject_id, is_elective: r.is_elective, elective_capacity: r.elective_capacity, subject: r.subjects })) as ClassSubject[]
      setClassSubjects(rows)
    } catch (e: unknown) {
      toast.error((e as {message?:string}).message ?? 'Failed to load class subjects')
    }
  }, [selectedClass, activeAyId])

  useEffect(() => { void loadClassSubjects() }, [loadClassSubjects])

  const remainingSubjects = useMemo(() => {
    const assigned = new Set(classSubjects.map(cs => cs.subject_id))
    return subjects.filter(s => !assigned.has(s.id))
  }, [subjects, classSubjects])

  const openDialog = (cs?: ClassSubject) => {
    if (cs) {
      setEditingItem(cs)
      setFormData({ 
        subject_id: cs.subject_id, 
        is_elective: cs.is_elective, 
        elective_capacity: cs.elective_capacity?.toString() ?? '' 
      })
    } else {
      setEditingItem(null)
      setFormData({ subject_id: '', is_elective: false, elective_capacity: '' })
    }
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditingItem(null)
    setFormData({ subject_id: '', is_elective: false, elective_capacity: '' })
  }

  async function save() {
    try {
      if (!selectedClass) { toast.error('Choose a class first'); return }
      if (!activeAyId) { toast.error('Activate an academic year first'); return }
      if (!formData.subject_id && !editingItem) { toast.error('Select a subject'); return }
      
      const capacity = formData.is_elective 
        ? (formData.elective_capacity ? Number(formData.elective_capacity) : null)
        : null
      
      if (formData.is_elective && (!capacity || capacity <= 0 || !Number.isInteger(capacity))) {
        toast.error('Elective capacity must be a positive integer')
        return
      }

      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      
      if (editingItem) {
        const { error } = await supabase
          .from('class_subjects')
          .update({ is_elective: formData.is_elective, elective_capacity: capacity })
          .eq('id', editingItem.id)
        if (error) throw error
        toast.success('Updated')
      } else {
        const { error } = await supabase
          .from('class_subjects')
          .insert({ 
            class_id: selectedClass, 
            subject_id: formData.subject_id, 
            academic_year_id: activeAyId, 
            is_elective: formData.is_elective, 
            elective_capacity: capacity 
          })
        if (error) throw error
        toast.success('Subject added to class')
      }
      
      closeDialog()
      await loadClassSubjects()
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23505') toast.error('Subject already added for this class in active year')
      else toast.error(err.message ?? 'Save failed')
    }
  }

  async function removeMapping(id: string) {
    if (!confirm('Remove this subject from class?')) return
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { error } = await supabase
        .from('class_subjects')
        .delete()
        .eq('id', id)
      if (error) throw error
      toast.success('Removed')
      await loadClassSubjects()
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23503') toast.error('Cannot remove: used by sections or student enrollments')
      else toast.error(err.message ?? 'Delete failed')
    }
  }

  return (
    <div className="space-y-4">
      {!canManage && <ActiveAYBanner />}

      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-sm">
          <Label htmlFor="class-select" className="mb-2 block">Class</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger id="class-select">
              <SelectValue placeholder="Select a class…" />
            </SelectTrigger>
            <SelectContent>
              {classes.map(c => (
                <SelectItem key={c.id} value={c.id}>
                  {`Grade ${c.grade_level}: ${c.name}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="ml-auto pt-8">
          <Button 
            disabled={!selectedClass || !canManage || remainingSubjects.length === 0} 
            onClick={() => openDialog()} 
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading…</div>
      ) : selectedClass && classSubjects.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <BookCheck className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">No subjects assigned to this class yet</p>
          {canManage && remainingSubjects.length > 0 && (
            <Button onClick={() => openDialog()} variant="outline" className="gap-2 mt-2">
              <Plus className="h-4 w-4" />
              Add your first subject
            </Button>
          )}
        </div>
      ) : selectedClass ? (
        <div className="overflow-hidden rounded-lg border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {classSubjects.map(cs => (
                <tr key={cs.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{cs.subject?.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{cs.subject?.code}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {cs.is_elective ? (
                      <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Elective{cs.elective_capacity ? ` (${cs.elective_capacity} seats)` : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        Required
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <Button onClick={() => openDialog(cs)} variant="ghost" size="sm" className="gap-1">
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button 
                      onClick={() => removeMapping(cs.id)} 
                      variant="ghost" 
                      size="sm"
                      className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Class Subject' : 'Add Subject to Class'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update the subject configuration.' : 'Select a subject and configure its settings.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {!editingItem && (
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Select value={formData.subject_id} onValueChange={v => setFormData(prev => ({ ...prev, subject_id: v }))}>
                  <SelectTrigger id="subject">
                    <SelectValue placeholder="Choose a subject…" />
                  </SelectTrigger>
                  <SelectContent>
                    {remainingSubjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                id="is_elective"
                checked={formData.is_elective}
                onChange={e => setFormData(prev => ({ ...prev, is_elective: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="is_elective" className="font-normal cursor-pointer">
                This is an elective subject
              </Label>
            </div>
            {formData.is_elective && (
              <div className="space-y-2">
                <Label htmlFor="capacity">Elective Capacity</Label>
                <Input 
                  id="capacity"
                  type="number"
                  min="1"
                  placeholder="Max students who can enroll"
                  value={formData.elective_capacity}
                  onChange={e => setFormData(prev => ({ ...prev, elective_capacity: e.target.value }))}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={save}>{editingItem ? 'Update' : 'Add Subject'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

