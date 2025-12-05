import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { ensureWorkspaceExists } from '@/lib/workspace-helpers'
import { type EmailOtpType } from '@supabase/supabase-js'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = searchParams.get('next') || '/dashboard'

  // Create redirect URL without sensitive tokens
  const redirectTo = request.nextUrl.clone()
  redirectTo.pathname = next
  redirectTo.searchParams.delete('token_hash')
  redirectTo.searchParams.delete('type')

  if (token_hash && type) {
    const supabase = await createServerClient()

    const { error, data } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    })

    if (!error && data.user) {
      // Auto-create workspace for new users
      await ensureWorkspaceExists(
        data.user.id, 
        data.user.email || 'user@example.com', 
        data.user.user_metadata?.name
      )

      redirectTo.searchParams.delete('next')
      return NextResponse.redirect(redirectTo)
    }
  }

  // Return to error page with instructions
  redirectTo.pathname = '/login'
  redirectTo.searchParams.set('error', 'Invalid or expired confirmation link')
  return NextResponse.redirect(redirectTo)
}

