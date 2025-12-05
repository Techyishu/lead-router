import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { getWorkspaceIdFromSession, isWorkspaceOwner } from '@/lib/session-helpers'
import { z } from 'zod'

const updateTemplateSchema = z.object({
  name: z.string().min(1).optional(),
  subject: z.string().min(1).optional(),
  body: z.string().min(1).optional(),
  is_default: z.boolean().optional(),
})

/**
 * Verifies template existence and workspace ownership.
 * Returns the template record if valid, null otherwise.
 */
async function verifyTemplateOwnership(
  templateId: string,
  workspaceId: string
): Promise<{ id: string; workspace_id: string; is_default: boolean; [key: string]: any } | null> {
  const supabase = await createServerClient()
  
  const { data: template, error: templateError } = await supabase
    .from('email_templates')
    .select('id, workspace_id, is_default')
    .eq('id', templateId)
    .single()

  if (templateError || !template || template.workspace_id !== workspaceId) {
    return null
  }

  return template
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: templateId } = await params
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
        { error: 'Only workspace owners can update templates' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updateTemplateSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      )
    }

    const supabase = await createServerClient()

    // Verify template belongs to workspace
    const template = await verifyTemplateOwnership(templateId, workspaceId)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // Use atomic function to update template with transactional safety
    // This ensures unset-and-set operations happen atomically, preventing race conditions
    const { data: updatedTemplateData, error: rpcError } = await supabase.rpc(
      'update_email_template_atomic',
      {
        p_template_id: templateId,
        p_workspace_id: workspaceId,
        p_name: validationResult.data.name ?? null,
        p_subject: validationResult.data.subject ?? null,
        p_body: validationResult.data.body ?? null,
        p_is_default: validationResult.data.is_default ?? null,
      }
    )

    // Handle errors with specific error codes
    if (rpcError) {
      console.error('Error updating template atomically:', rpcError)
      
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
      
      // Check for template not found error
      if (rpcError.code === 'P0001' || rpcError.message?.includes('not found')) {
        return NextResponse.json(
          { error: 'Template not found or does not belong to workspace' },
          { status: 404 }
        )
      }
      
      // Generic error
      return NextResponse.json(
        { 
          error: 'Failed to update template',
          details: rpcError.message 
        },
        { status: 500 }
      )
    }

    if (!updatedTemplateData) {
      return NextResponse.json(
        { error: 'Failed to update template: no data returned' },
        { status: 500 }
      )
    }

    // Convert jsonb result to plain object
    const updatedTemplate = updatedTemplateData as any

    return NextResponse.json({ template: updatedTemplate }, { status: 200 })
  } catch (error) {
    console.error('PATCH /api/email-templates/[id] error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: templateId } = await params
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
        { error: 'Only workspace owners can delete templates' },
        { status: 403 }
      )
    }

    const supabase = await createServerClient()

    // Verify template belongs to workspace
    const template = await verifyTemplateOwnership(templateId, workspaceId)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // If this is the default template, set another template as default before deletion
    if (template.is_default) {
      // Find another template in the same workspace (prefer most recent)
      const { data: otherTemplates, error: findError } = await supabase
        .from('email_templates')
        .select('id')
        .eq('workspace_id', workspaceId)
        .neq('id', templateId)
        .order('created_at', { ascending: false })
        .limit(1)

      if (findError) {
        console.error('Error finding alternative template:', findError)
        return NextResponse.json(
          { error: 'Failed to find alternative template' },
          { status: 500 }
        )
      }

      // If there are other templates, set the first one as default
      if (otherTemplates && otherTemplates.length > 0) {
        const { error: updateError } = await supabase
          .from('email_templates')
          .update({ is_default: true })
          .eq('id', otherTemplates[0].id)

        if (updateError) {
          console.error('Error setting new default template:', updateError)
          return NextResponse.json(
            { error: 'Failed to set new default template' },
            { status: 500 }
          )
        }
      } else {
        // No other templates exist - prevent deletion to maintain workspace integrity
        return NextResponse.json(
          { error: 'Cannot delete the default template when it is the only template in the workspace' },
          { status: 409 }
        )
      }
    }

    const { error: deleteError } = await supabase
      .from('email_templates')
      .delete()
      .eq('id', templateId)

    if (deleteError) {
      console.error('Error deleting template:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete template' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('DELETE /api/email-templates/[id] error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

