import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, createServerAdminClient } from '@/lib/supabase-server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ workspace_id: string }> }
) {
  try {
    const { workspace_id } = await params

    // Validate workspace_id is UUID
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workspace_id)) {
      return NextResponse.json(
        { error: 'Invalid workspace ID format' },
        { status: 400 }
      )
    }

    // Authorization check: verify user is authenticated
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Authorization check: verify user is a member of the workspace
    // Check if user is owner
    const { data: workspace } = await supabase
      .from('workspaces')
      .select('owner')
      .eq('id', workspace_id)
      .single()

    const isOwner = workspace?.owner === user.id

    // If not owner, check if user is a member
    if (!isOwner) {
      const { data: membership } = await supabase
        .from('users_workspaces')
        .select('workspace_id')
        .eq('workspace_id', workspace_id)
        .eq('user_id', user.id)
        .single()

      if (!membership) {
        return NextResponse.json(
          { error: 'You do not have access to this workspace' },
          { status: 403 }
        )
      }
    }

    const adminSupabase = createServerAdminClient()

    // Get total count for informational purposes
    const { count: totalCount, error: countError } = await adminSupabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspace_id)

    if (countError) {
      console.error('Count error:', countError)
      return NextResponse.json(
        { error: 'Failed to fetch leads count', details: countError.message },
        { status: 500 }
      )
    }

    // Safety limit: prevent loading too many leads at once (5000 max)
    const MAX_LEADS = 5000
    const shouldLimit = totalCount && totalCount > MAX_LEADS

    // Get all leads grouped by status (kanban columns)
    // For kanban boards, we need ALL leads in each status, not a paginated subset
    let query = adminSupabase
      .from('leads')
      .select(`
        id,
        name,
        phone,
        email,
        source,
        campaign,
        status,
        owner_id,
        created_at,
        due_at,
        salespeople (
          id,
          name,
          email,
          whatsapp
        )
      `)
      .eq('workspace_id', workspace_id)
      .order('created_at', { ascending: false })

    // Apply limit only if we have too many leads
    if (shouldLimit) {
      query = query.limit(MAX_LEADS)
    }

    const { data: leads, error: leadsError } = await query

    if (leadsError) {
      console.error('Leads error:', leadsError)
      return NextResponse.json(
        { error: 'Failed to fetch leads', details: leadsError.message },
        { status: 500 }
      )
    }

    // Group leads by status for kanban
    const kanbanData = {
      new: [] as typeof leads,
      contacted: [] as typeof leads,
      qualified: [] as typeof leads,
      converted: [] as typeof leads,
      lost: [] as typeof leads,
    }

    leads?.forEach((lead) => {
      const status = (lead.status || 'new') as keyof typeof kanbanData
      if (kanbanData[status]) {
        kanbanData[status].push(lead)
      } else {
        kanbanData.new.push(lead)
      }
    })

    return NextResponse.json(
      {
        success: true,
        data: kanbanData,
        meta: {
          total: totalCount || 0,
          returned: leads?.length || 0,
          truncated: totalCount ? totalCount > (leads?.length || 0) : false,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Leads API error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

