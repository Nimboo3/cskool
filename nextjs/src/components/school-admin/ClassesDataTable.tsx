'use client'

import { useEffect, useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useTenant } from '@/lib/context/TenantContext'

interface ClassItem {
  id: string
  name: string
  grade_level: number
  description: string | null
  created_at: string
}

export default function ClassesDataTable() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<ClassItem[]>([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<ClassItem | null>(null)
  const [form, setForm] = useState<{name:string; grade_level:number; description:string}>({name:'', grade_level:1, description:''})
  const { schoolId } = useTenant()

  useEffect(() => { load() }, [])

  async function load() {
    try {
      setLoading(true)
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { data, error } = await supabase
        .from('classes')
        .select('id,name,grade_level,description,created_at')
        .order('grade_level', { ascending: true })
      if (error) throw error
      setItems(data as ClassItem[])
    } catch (e: unknown) {
      console.error(e)
      const msg = e instanceof Error ? e.message : 'Failed to load classes'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  function startCreate() {
    setEditing(null)
    setForm({ name:'', grade_level:1, description:'' })
    setOpen(true)
  }
  function startEdit(item: ClassItem) {
    setEditing(item)
    setForm({ name:item.name, grade_level:item.grade_level, description:item.description ?? '' })
    setOpen(true)
  }

  async function save() {
    try {
      if (!schoolId) {
        toast.error('Missing school context')
        return
      }
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      if (editing) {
        const { error } = await supabase
          .from('classes')
          .update({ name: form.name, grade_level: form.grade_level, description: form.description || null })
          .eq('id', editing.id)
        if (error) throw error
        toast.success('Class updated')
      } else {
        const { error } = await supabase
          .from('classes')
          .insert({ school_id: schoolId, name: form.name, grade_level: form.grade_level, description: form.description || null })
        if (error) throw error
        toast.success('Class created')
      }
      setOpen(false)
      await load()
    } catch (e: unknown) {
      type PgErr = { code?: string; message?: string }
      const err = e as PgErr
      if (err.code === '23505') toast.error('A class for this grade already exists')
      else toast.error(err.message ?? 'Save failed')
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this class?')) return
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { error } = await supabase
        .from('classes')
        .delete()
        .eq('id', id)
      if (error) throw error
      toast.success('Deleted')
      await load()
    } catch (e: unknown) {
      type PgErr = { code?: string; message?: string }
      const err = e as PgErr
      if (err.code === '23503') toast.error('Cannot delete: class has dependent sections')
      else toast.error(err.message ?? 'Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900">Classes</h2>
          <p className="text-sm text-secondary-600 mt-1">Manage grade levels for your school</p>
        </div>
        <button onClick={startCreate} className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold hover:from-primary-600 hover:to-primary-700 shadow-lg hover:shadow-xl transition-all duration-200">
          Add Class
        </button>
      </div>
      {loading ? (
        <div className="card-soft p-12">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            <p className="text-secondary-600 font-medium">Loading classes...</p>
          </div>
        </div>
      ) : (
        <div className="card-soft overflow-hidden">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-gradient-to-r from-secondary-50 to-secondary-100/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-secondary-700 uppercase tracking-wider">Grade</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-secondary-700 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-secondary-700 uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-secondary-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-100">
              {items.map(it => (
                <tr key={it.id} className="hover:bg-secondary-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-primary-100 text-primary-800 ring-1 ring-inset ring-primary-600/20">
                      {it.grade_level}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-secondary-900">{it.name}</td>
                  <td className="px-6 py-4 text-secondary-600">{it.description || '—'}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => startEdit(it)} className="px-3 py-1.5 text-sm rounded-lg border-2 border-secondary-300 hover:border-primary-500 hover:text-primary-600 transition-all duration-200 font-medium">
                      Edit
                    </button>
                    <button onClick={() => remove(it.id)} className="px-3 py-1.5 text-sm rounded-lg border-2 border-red-300 text-red-600 hover:bg-red-50 hover:border-red-500 transition-all duration-200 font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-900/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl animate-scale-in">
            <div className="px-6 py-5 border-b border-secondary-200 bg-gradient-to-r from-primary-50 to-primary-100/50">
              <h3 className="text-xl font-bold text-secondary-900">{editing ? 'Edit Class' : 'Create Class'}</h3>
              <p className="text-sm text-secondary-600 mt-1">Manage grade level information</p>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-secondary-900 mb-2">Grade Level</label>
                <input type="number" min={1} max={12} value={form.grade_level}
                  onChange={e => setForm(f => ({...f, grade_level: Number(e.target.value)}))}
                  className="w-full rounded-lg border-2 border-secondary-300 px-4 py-2.5 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all duration-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-secondary-900 mb-2">Name</label>
                <input value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))}
                  className="w-full rounded-lg border-2 border-secondary-300 px-4 py-2.5 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all duration-200" 
                  placeholder="e.g., First Grade" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-secondary-900 mb-2">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))}
                  className="w-full rounded-lg border-2 border-secondary-300 px-4 py-2.5 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all duration-200" 
                  rows={3}
                  placeholder="Optional description" />
              </div>
            </div>
            <div className="px-6 py-4 bg-secondary-50 border-t border-secondary-200 flex justify-end gap-3 rounded-b-2xl">
              <button onClick={() => setOpen(false)} className="px-5 py-2.5 rounded-lg border-2 border-secondary-300 hover:bg-secondary-50 font-semibold transition-all duration-200">
                Cancel
              </button>
              <button onClick={save} className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold hover:from-primary-600 hover:to-primary-700 shadow-lg hover:shadow-xl transition-all duration-200">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
