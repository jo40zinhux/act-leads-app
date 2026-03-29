import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-anon-key'

// Export a flag to easily check if the app is connected to a real backend
export const isConfigured = !!import.meta.env.VITE_SUPABASE_URL

// Initialize the Supabase client safely
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
