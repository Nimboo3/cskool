import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import 'react-native-url-polyfill/auto'
import { Database } from './types'
import Constants from 'expo-constants'

// Read runtime config injected by app.config.ts (keeps secrets out of git).
const extra = (Constants?.expoConfig?.extra || {}) as Record<string, string>
const supabaseUrl = extra.supabaseUrl
const supabaseAnonKey = extra.supabaseAnonKey

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail fast for easier setup in development
  console.warn('Missing Supabase config. Provide EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY via .env (used by app.config.ts) or set app.json extra locally.')
}

export const supabase = createClient<Database>(supabaseUrl!, supabaseAnonKey!, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

export async function uploadFile(userId: string, filename: string, uri: string, mimeType?: string) {
  filename = filename.replace(/[^0-9a-zA-Z!\-_.*'()]/g, '_')
  filename = `${userId}/${filename}`
  
  const response = await fetch(uri)
  const arrayBuffer = await response.arrayBuffer()
  const fileData = new Uint8Array(arrayBuffer)
  
  return supabase.storage.from('files').upload(filename, fileData, {
    contentType: mimeType || 'application/octet-stream',
    upsert: false,
  })
}

export async function getFiles(userId: string) {
  return supabase.storage.from('files').list(userId)
}

export async function deleteFile(userId: string, filename: string) {
  filename = `${userId}/${filename}`
  return supabase.storage.from('files').remove([filename])
}

export async function shareFile(userId: string, filename: string, timeInSec: number) {
  filename = `${userId}/${filename}`
  return supabase.storage.from('files').createSignedUrl(filename, timeInSec)
}