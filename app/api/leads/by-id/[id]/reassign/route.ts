import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { getWorkspaceIdFromSession, isWorkspaceOwner } from '@/lib/session-helpers'
import { z } from 'zod'

const reassignSchema = z.object({
  owner_id: z.string().uuid('Invalid owner ID'),
})

export async function PATCH(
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
    const validationResult = reassignSchema.safeParse(body)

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

    // Only workspace owners can reassign
    const userIsOwner = await isWorkspaceOwner(workspaceId)
    if (!userIsOwner) {
      return NextResponse.json(
        { error: 'Only workspace owners can reassign leads' },
        { status: 403 }
      )
    }

    // Verify lead belongs to workspace
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('workspace_id, owner_id')
      .eq('id', leadId)
      .single()

    if (leadError || !lead || lead.workspace_id !== workspaceId) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Verify new owner belongs to workspace
    const { data: newOwner, error: ownerError } = await supabase
      .from('salespeople')
      .select('id, name')
      .eq('id', validationResult.data.owner_id)
      .eq('workspace_id', workspaceId)
      .single()

    if (ownerError || !newOwner) {
      return NextResponse.json(
        { error: 'Invalid salesperson' },
        { status: 400 }
      )
    }

    // Get old owner name for activity log
    let oldOwnerName = 'Unassigned'
    if (lead.owner_id) {
      const { data: oldOwner } = await supabase
        .from('salespeople')
        .select('name')
        .eq('id', lead.owner_id)
        .single()
      if (oldOwner) {
        oldOwnerName = oldOwner.name
      }
    }

    // Update lead
    const { error: updateError } = await supabase
      .from('leads')
      .update({ owner_id: validationResult.data.owner_id })
      .eq('id', leadId)

    if (updateError) {
      console.error('Error reassigning lead:', updateError)
      return NextResponse.json(
        { error: 'Failed to reassign lead' },
        { status: 500 }
      )
    }

    // Create activity log
    await supabase.from('lead_activities').insert({
      lead_id: leadId,
      user_id: user.id,
      activity_type: 'reassigned',
      description: `Reassigned from ${oldOwnerName} to ${newOwner.name}`,
      metadata: {
        old_owner_id: lead.owner_id,
        new_owner_id: validationResult.data.owner_id,
      },
    })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('PATCH /api/leads/[id]/reassign error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

