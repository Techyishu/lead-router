import { createBrowserClient } from '@supabase/ssr'

/**
 * Creates a Supabase client for browser/client-side operations
 * Uses browser storage for authentication state
 */
export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl) {
    throw new Error(
      'Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL. Please ensure it is set in your environment variables.'
    )
  }

  if (!supabaseAnonKey) {
    throw new Error(
      'Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY. Please ensure it is set in your environment variables.'
    )
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

