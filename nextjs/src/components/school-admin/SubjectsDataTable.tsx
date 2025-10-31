'use client'

import { useEffect, useState } from 'react'
import { createSPASassClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useTenant } from '@/lib/context/TenantContext'

interface SubjectItem { id: string; name: string; code: string; description: string | null; status: 'active'|'archived' }

export default function SubjectsDataTable() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<SubjectItem[]>([])
  const { schoolId } = useTenant()

  useEffect(() => { void load() }, [])

  async function load() {
    try {
      setLoading(true)
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { data, error } = await supabase
        .from('subjects')
        .select('id,name,code,description,status')
        .order('name', { ascending: true })
      if (error) throw error
      setItems(data as SubjectItem[])
    } catch (e: unknown) {
      toast.error((e as {message?:string}).message ?? 'Failed to load subjects')
    } finally { setLoading(false) }
  }

  async function save(item?: SubjectItem) {
    try {
      if (!schoolId) { toast.error('Missing school context'); return }
      const name = prompt('Subject name', item?.name ?? '')?.trim()
      if (!name) return
      const code = prompt('Subject code', item?.code ?? '')?.trim()
      if (!code) return
      const description = prompt('Description (optional)', item?.description ?? '') ?? ''
      const status = (prompt("Status: 'active' or 'archived'", item?.status ?? 'active') ?? 'active').trim() as 'active'|'archived'
      if (!['active','archived'].includes(status)) { toast.error('Invalid status'); return }
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      if (item) {
        const { error } = await supabase
          .from('subjects')
          .update({ name, code, description: description || null, status })
          .eq('id', item.id)
        if (error) throw error
        toast.success('Subject updated')
      } else {
        const { error } = await supabase
          .from('subjects')
          .insert({ school_id: schoolId, name, code, description: description || null, status })
        if (error) throw error
        toast.success('Subject created')
      }
      await load()
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23505') toast.error('Code must be unique in your school')
      else toast.error(err.message ?? 'Save failed')
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this subject?')) return
    try {
      const spa = await createSPASassClient()
      const supabase = spa.getSupabaseClient()
      const { error } = await supabase
        .from('subjects')
        .delete()
        .eq('id', id)
      if (error) throw error
      toast.success('Deleted')
      await load()
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err.code === '23503') toast.error('Cannot delete: subject is used by classes')
      else toast.error(err.message ?? 'Delete failed')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Subjects</h2>
        <button onClick={() => save()} className="px-3 py-2 bg-primary-600 text-white rounded-md">Add Subject</button>
      </div>

      {loading ? <div>Loading…</div> : (
        <div className="overflow-hidden rounded-md border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {items.map(it => (
                <tr key={it.id}>
                  <td className="px-4 py-2">{it.name}</td>
                  <td className="px-4 py-2">{it.code}</td>
                  <td className="px-4 py-2">
                    <span className={"inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium " + (it.status==='active'?'bg-green-50 text-green-700':'bg-gray-100 text-gray-700')}>{it.status}</span>
                  </td>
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
