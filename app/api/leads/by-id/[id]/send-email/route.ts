import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { getWorkspaceIdFromSession } from '@/lib/session-helpers'
import { sendEmail } from '@/lib/api-helpers'
import { z } from 'zod'

const sendEmailSchema = z.object({
  to: z.string().email('Invalid email address'),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().min(1, 'Body is required'),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leadId } = await params
    const workspaceId = await getWorkspaceIdFromSession()

    if (!workspaceId) {
      return NextResponse.json(
        { error: 'No workspace found for current user' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validationResult = sendEmailSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      )
    }

    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Verify lead belongs to workspace
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('workspace_id, name')
      .eq('id', leadId)
      .single()

    if (leadError || !lead || lead.workspace_id !== workspaceId) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Send email
    const emailSent = await sendEmail(
      validationResult.data.to,
      validationResult.data.subject,
      validationResult.data.body
    )

    if (!emailSent) {
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      )
    }

    // Create activity log
    await supabase.from('lead_activities').insert({
      lead_id: leadId,
      user_id: user.id,
      activity_type: 'email_sent',
      description: `Sent email to ${validationResult.data.to}`,
      metadata: {
        email_subject: validationResult.data.subject,
      },
    })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('POST /api/leads/[id]/send-email error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

