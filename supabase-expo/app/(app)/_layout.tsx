import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Tabs } from 'expo-router'
import { BookOpen, FolderOpen, Home, ListTodo, Settings } from 'lucide-react-native'
import { useTranslation } from '@/node_modules/react-i18next'

export default function AppLayout() {
  const colorScheme = useColorScheme()
  const colors = Colors[colorScheme ?? 'light']
  const { t } = useTranslation()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background, 
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('app.home'),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="storage"
        options={{
          title: t('app.storage'),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => <FolderOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: t('app.tasks'),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => <ListTodo size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="assignments"
        options={{
          title: 'Assignments',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('app.settings'),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => <Settings size={size} color={color} />,
        }}
      />
    </Tabs>
  )
}