import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { getWorkspaceIdFromSession } from '@/lib/session-helpers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leadId } = await params
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get workspace to verify access
    const workspaceId = await getWorkspaceIdFromSession()
    if (!workspaceId) {
      return NextResponse.json({ error: 'No workspace found' }, { status: 401 })
    }

    // Verify lead belongs to workspace
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('workspace_id')
      .eq('id', leadId)
      .single()

    if (leadError || !lead || lead.workspace_id !== workspaceId) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Get activities with user info
    const { data: activities, error: activitiesError } = await supabase
      .from('lead_activities')
      .select(`
        id,
        activity_type,
        description,
        metadata,
        created_at,
        user_id,
        profiles:user_id (
          id,
          name,
          email
        )
      `)
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false })

    if (activitiesError) {
      console.error('Error fetching activities:', activitiesError)
      return NextResponse.json(
        { error: 'Failed to fetch activities' },
        { status: 500 }
      )
    }

    return NextResponse.json({ activities: activities || [] }, { status: 200 })
  } catch (error) {
    console.error('GET /api/leads/[id]/activities error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

