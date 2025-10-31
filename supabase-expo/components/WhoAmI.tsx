import { useEffect, useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Card } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'

type ProfileLite = { role: string | null; school_id: string | null }
type SchoolLite = { name: string | null }

export function WhoAmI() {
  const scheme = useColorScheme()
  const colors = Colors[scheme ?? 'light']
  const [email, setEmail] = useState<string | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [school, setSchool] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!mounted || !user) return
      setEmail(user.email ?? null)

      // Type result using select's generics instead of .returns<T>()
      const { data: profile } = await supabase
        .from('profiles')
        .select<'role, school_id', ProfileLite>('role, school_id')
        .eq('id', user.id)
        .maybeSingle()

      const p = (profile ?? null) as ProfileLite | null
      setRole(p?.role ?? null)

      if (p?.school_id) {
        const { data: schoolRec } = await supabase
          .from('schools')
          .select<'name', SchoolLite>('name')
          .eq('id', p.school_id)
          .maybeSingle()

        const s = (schoolRec ?? null) as SchoolLite | null
        setSchool(s?.name ?? p.school_id)
      } else {
        setSchool(null)
      }
    })()
    return () => { mounted = false }
  }, [])

  if (!email) return null

  return (
    <Card>
      <View style={styles.container}>
        <Text style={[styles.line, { color: colors.text }]}>
          <Text style={[styles.muted, { color: colors.icon }]}>User:</Text> {email}
        </Text>
        <Text style={[styles.line, { color: colors.text }]}>
          <Text style={[styles.muted, { color: colors.icon }]}>Role:</Text> {role ?? 'unknown'}
        </Text>
        <Text style={[styles.line, { color: colors.text }]}>
          <Text style={[styles.muted, { color: colors.icon }]}>School:</Text> {school ?? 'none'}
        </Text>
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  container: { padding: 12 },
  line: { fontSize: 14, marginBottom: 6 },
  muted: { opacity: 0.7 },
})
