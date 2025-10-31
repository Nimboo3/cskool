'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useTenant } from '@/lib/context/TenantContext'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ActiveAYBanner } from './ActiveAYBanner'
import { Edit, UserCheck, X } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface SectionSubject {
  id: string
  section_id: string
  teacher_id: string | null
  class_subject_id: string
  class_subjects: {
    subjects: {
      name: string
      code: string
    }
  }
  profiles: {
    first_name: string
    last_name: string
  } | null
}

interface TeacherOption {
  id: string
  first_name: string
  last_name: string
}

export default function AssignTeachers() {
  const { schoolId } = useTenant()
  const [sectionSubjects, setSectionSubjects] = useState<SectionSubject[]>([])
  const [teachers, setTeachers] = useState<TeacherOption[]>([])
  const [loading, setLoading] = useState(true)
  const [activeAyId, setActiveAyId] = useState<string | undefined>()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SectionSubject | null>(null)
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('')

  const load = useCallback(async () => {
    if (!schoolId) return
    try {
      setLoading(true)
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()

      // Get active AY
      const rpcRes = await supabase.rpc('get_current_academic_year_id', { 
        p_school_id: schoolId as unknown as never 
      }) as unknown as { data: string | null; error: { message?: string } | null }
      
      if (rpcRes.error) throw rpcRes.error
      const ayId = rpcRes.data ?? undefined
      setActiveAyId(ayId)

      if (!ayId) {
        setLoading(false)
        return
      }

      // Load section subjects for active AY
      const { data: ssData, error: ssError } = await supabase
        .from('section_subjects')
        .select(`
          id,
          section_id,
          teacher_id,
          class_subject_id,
          class_subjects!inner(
            subjects!inner(name, code)
          ),
          profiles(first_name, last_name)
        `)
        .eq('class_subjects.academic_year_id', ayId)

      if (ssError) throw ssError

      // Load available teachers (users with teacher role at this school)
      const { data: teacherData, error: teacherError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .eq('school_id', schoolId)
        .eq('role', 'teacher')
        .order('last_name', { ascending: true })

      if (teacherError) throw teacherError

      setSectionSubjects(ssData as unknown as SectionSubject[])
      setTeachers(teacherData as unknown as TeacherOption[])
    } catch (e: unknown) {
      toast.error((e as { message?: string }).message ?? 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [schoolId])

  useEffect(() => {
    void load()
  }, [load])

  const canManage = useMemo(() => Boolean(activeAyId), [activeAyId])

  const openDialog = (ss: SectionSubject) => {
    setEditingItem(ss)
    setSelectedTeacherId(ss.teacher_id ?? '')
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditingItem(null)
    setSelectedTeacherId('')
  }

  async function save() {
    try {
      if (!editingItem) return

      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()

      const teacherId = selectedTeacherId === '' ? null : selectedTeacherId

      const { error } = await supabase
        .from('section_subjects')
        .update({ teacher_id: teacherId })
        .eq('id', editingItem.id)

      if (error) throw error

      toast.success(teacherId ? 'Teacher assigned' : 'Teacher unassigned')
      closeDialog()
      await load()
    } catch (e: unknown) {
      toast.error((e as { message?: string }).message ?? 'Assignment failed')
    }
  }

  return (
    <div className="space-y-4">
      {!canManage && <ActiveAYBanner />}

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading…</div>
      ) : sectionSubjects.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <UserCheck className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">
            No section subjects found for the active academic year
          </p>
          <p className="text-sm text-gray-400">
            Create sections and assign subjects first
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned Teacher
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {sectionSubjects.map((ss) => (
                <tr key={ss.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">
                    {ss.class_subjects.subjects.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {ss.class_subjects.subjects.code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {ss.profiles ? (
                      <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                        <UserCheck className="h-3 w-3" />
                        {ss.profiles.first_name} {ss.profiles.last_name}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button
                      onClick={() => openDialog(ss)}
                      variant="ghost"
                      size="sm"
                      className="gap-1"
                      disabled={!canManage}
                    >
                      <Edit className="h-3 w-3" />
                      {ss.teacher_id ? 'Reassign' : 'Assign'}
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
            <DialogTitle>Assign Teacher</DialogTitle>
            <DialogDescription>
              {editingItem && (
                <>
                  Assign a teacher to{' '}
                  <strong>{editingItem.class_subjects.subjects.name}</strong> (
                  {editingItem.class_subjects.subjects.code})
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="teacher">Teacher</Label>
              <Select value={selectedTeacherId} onValueChange={setSelectedTeacherId}>
                <SelectTrigger id="teacher">
                  <SelectValue placeholder="Select a teacher…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">
                    <span className="flex items-center gap-2 text-gray-500">
                      <X className="h-3 w-3" />
                      Unassigned
                    </span>
                  </SelectItem>
                  {teachers.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.first_name} {t.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={save}>Save Assignment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
