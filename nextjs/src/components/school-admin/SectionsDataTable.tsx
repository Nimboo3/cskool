'use client'

import { useEffect, useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface ClassItem { id: string; name: string; grade_level: number }
interface SectionItem { id: string; class_id: string; name: string; capacity: number }

export default function SectionsDataTable() {
  const [loading, setLoading] = useState(true)
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [selectedClass, setSelectedClass] = useState<string>('')
  const [items, setItems] = useState<SectionItem[]>([])

  // keep selection state only; derive details as needed

  useEffect(() => { void loadClasses() }, [])
  useEffect(() => { if (selectedClass) void loadSections(selectedClass) }, [selectedClass])

  async function loadClasses() {
    try {
      setLoading(true)
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { data, error } = await supabase
        .from('classes')
        .select('id,name,grade_level')
        .order('grade_level', { ascending: true })
      if (error) throw error
  const list = (data as ClassItem[]) ?? []
  setClasses(list)
  if (list.length > 0) setSelectedClass(list[0].id)
    } catch (e: unknown) {
      const msg = (e as {message?:string}).message ?? 'Failed to load classes'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  async function loadSections(classId: string) {
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { data, error } = await supabase
        .from('sections')
        .select('id,class_id,name,capacity')
        .eq('class_id', classId)
        .order('name', { ascending: true })
      if (error) throw error
      setItems(data as SectionItem[])
    } catch (e: unknown) {
      toast.error((e as {message?:string}).message ?? 'Failed to load sections')
    }
  }

  async function save(item?: SectionItem) {
    try {
      if (!selectedClass) { toast.error('Select a class first'); return }
      const name = prompt('Section name (e.g., A, B, C)', item?.name ?? '')?.trim()
      if (!name) return
      const capacityStr = prompt('Capacity', String(item?.capacity ?? 30))
      if (!capacityStr) return
      const capacity = Number(capacityStr)
      if (!Number.isFinite(capacity) || capacity <= 0) { toast.error('Invalid capacity'); return }

      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      if (item) {
        const { error } = await supabase
          .from('sections')
          .update({ name, capacity })
          .eq('id', item.id)
        if (error) throw error
        toast.success('Section updated')
      } else {
        const { error } = await supabase
          .from('sections')
          .insert({ class_id: selectedClass, name, capacity })
        if (error) throw error
        toast.success('Section created')
      }
      await loadSections(selectedClass)
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23505') toast.error('Section name must be unique in class')
      else toast.error(err.message ?? 'Save failed')
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this section?')) return
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { error } = await supabase
        .from('sections')
        .delete()
        .eq('id', id)
      if (error) throw error
      toast.success('Deleted')
      await loadSections(selectedClass)
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23503') toast.error('Cannot delete: section has dependent data')
      else toast.error(err.message ?? 'Delete failed')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-600">Class</label>
        <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="rounded-md border px-3 py-2">
          {classes.map(c => (
            <option key={c.id} value={c.id}>{c.grade_level} - {c.name}</option>
          ))}
        </select>
        <div className="ml-auto">
          <button onClick={() => save()} className="px-3 py-2 bg-primary-600 text-white rounded-md">Add Section</button>
        </div>
      </div>

      {loading ? <div>Loading…</div> : (
        <div className="overflow-hidden rounded-md border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {items.map(it => (
                <tr key={it.id}>
                  <td className="px-4 py-2">{it.name}</td>
                  <td className="px-4 py-2">{it.capacity}</td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <button onClick={() => save(it)} className="px-2 py-1 text-sm rounded-md border">Edit</button>
                    <button onClick={() => remove(it.id)} className="px-2 py-1 text-sm rounded-md border text-red-600">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
