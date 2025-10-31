// @ts-nocheck
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

type Assignment = {
  section_id: string
  section_name: string
  class_id: string
  class_name: string
  grade_level: number
  subject_id: string
  subject_name: string
  subject_code: string
  is_elective: boolean
}

export default function AssignmentsScreen() {
  const colorScheme = useColorScheme()
  const colors = Colors[colorScheme ?? 'light']
  const [items, setItems] = useState<Assignment[]>([])
  const [error, setError] = useState<string>('')

  useEffect(() => { void load() }, [])

  async function load() {
    setError('')
    try {
      const { data: userRes, error: userErr } = await supabase.auth.getUser()
      if (userErr) throw userErr
      const userId = userRes.user?.id
      if (!userId) { setItems([]); return }
  const { data, error } = await (supabase.rpc as any)('get_teacher_assignments', { p_teacher_id: userId })
      if (error) throw error
      setItems((data ?? []) as Assignment[])
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load assignments')
    }
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>My Assignments</Text>
      {error ? (
        <Text style={{ color: 'red' }}>{error}</Text>
      ) : items.length === 0 ? (
        <Text style={{ color: colors.text }}>No assignments yet.</Text>
      ) : (
        <View style={{ gap: 12, width: '100%' }}>
          {items.map((a) => (
            <View key={`${a.section_id}-${a.subject_id}`} style={[styles.card, { borderColor: '#e5e7eb' }]}> 
              <Text style={[styles.cardTitle, { color: colors.text }]}>{a.subject_name} ({a.subject_code}) {a.is_elective ? '• Elective' : ''}</Text>
              <Text style={{ color: colors.text }}>{`Grade ${a.grade_level} • ${a.class_name} • Section ${a.section_name}`}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
})
