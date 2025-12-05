import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { getWorkspaceIdFromSession, isWorkspaceOwner } from '@/lib/session-helpers'
import { z } from 'zod'

const createTemplateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().min(1, 'Body is required'),
  is_default: z.boolean().optional(),
})

const updateTemplateSchema = createTemplateSchema.partial()

export async function GET() {
  try {
    const workspaceId = await getWorkspaceIdFromSession()
    if (!workspaceId) {
      return NextResponse.json(
        { error: 'No workspace found for current user' },
        { status: 401 }
      )
    }

    const supabase = await createServerClient()
    const { data: templates, error } = await supabase
      .from('email_templates')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching templates:', error)
      return NextResponse.json(
        { error: 'Failed to fetch templates' },
        { status: 500 }
      )
    }

    return NextResponse.json({ templates: templates || [] }, { status: 200 })
  } catch (error) {
    console.error('GET /api/email-templates error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const workspaceId = await getWorkspaceIdFromSession()
    if (!workspaceId) {
      return NextResponse.json(
        { error: 'No workspace found for current user' },
        { status: 401 }
      )
    }

    const userIsOwner = await isWorkspaceOwner(workspaceId)
    if (!userIsOwner) {
      return NextResponse.json(
        { error: 'Only workspace owners can create templates' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = createTemplateSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      )
    }

    const supabase = await createServerClient()

    // Use atomic function to create template with transactional safety
    // This ensures unset-and-set operations happen atomically, preventing race conditions
    const { data: templateData, error: rpcError } = await supabase.rpc(
      'create_email_template_atomic',
      {
        p_workspace_id: workspaceId,
        p_name: validationResult.data.name,
        p_subject: validationResult.data.subject,
        p_body: validationResult.data.body,
        p_is_default: validationResult.data.is_default || false,
      }
    )

    // Handle errors with specific error codes
    if (rpcError) {
      console.error('Error creating template atomically:', rpcError)
      
      // Check for unique constraint violation (race condition detected)
      if (rpcError.code === '23505' || rpcError.message?.includes('unique') || rpcError.message?.includes('default')) {
        return NextResponse.json(
          { 
            error: 'Cannot set template as default: another template is already set as default for this workspace. Please try again.',
            code: 'UNIQUE_VIOLATION'
          },
          { status: 409 }
        )
      }
      
      // Generic error
      return NextResponse.json(
        { 
          error: 'Failed to create template',
          details: rpcError.message 
        },
        { status: 500 }
      )
    }

    if (!templateData) {
      return NextResponse.json(
        { error: 'Failed to create template: no data returned' },
        { status: 500 }
      )
    }

    // Convert jsonb result to plain object
    const template = templateData as any

    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    console.error('POST /api/email-templates error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

