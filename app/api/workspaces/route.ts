import { NextRequest, NextResponse } from 'next/server'
import { createServerAdminClient, createServerClient } from '@/lib/supabase-server'
import { createWorkspaceSchema } from '@/lib/schemas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate with Zod
    const validationResult = createWorkspaceSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.issues,
        },
        { status: 400 }
      )
    }

    // Authentication check: verify user is authenticated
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

    // Authorization: ignore any owner_id from request and set to authenticated user's ID
    // This prevents privilege escalation by ensuring users can only create workspaces for themselves
    const workspaceData = {
      ...validationResult.data,
      owner_id: user.id,
    }

    const adminSupabase = createServerAdminClient()

    // Verify owner exists in profiles
    const { data: owner, error: ownerError } = await adminSupabase
      .from('profiles')
      .select('id')
      .eq('id', workspaceData.owner_id)
      .single()

    if (ownerError || !owner) {
      return NextResponse.json(
        { error: 'Owner profile not found' },
        { status: 404 }
      )
    }

    // Create workspace
    const { data: workspace, error: workspaceError } = await adminSupabase
      .from('workspaces')
      .insert({
        name: workspaceData.name,
        owner: workspaceData.owner_id,
      })
      .select()
      .single()

    if (workspaceError || !workspace) {
      console.error('Workspace creation error:', workspaceError)
      return NextResponse.json(
        {
          error: 'Failed to create workspace',
          details: workspaceError?.message,
        },
        { status: 500 }
      )
    }

    // Create first salesperson (owner)
    // Note: If this fails, we'll rollback the workspace creation to maintain data consistency
    const { data: salesperson, error: salespersonError } = await adminSupabase
      .from('salespeople')
      .insert({
        workspace_id: workspace.id,
        name: workspaceData.salesperson_name,
        email: workspaceData.salesperson_email,
        whatsapp: workspaceData.salesperson_whatsapp,
      })
      .select()
      .single()

    if (salespersonError) {
      console.error('Salesperson creation error:', salespersonError)
      
      // Rollback: Delete the workspace to maintain data consistency
      // A workspace without its initial salesperson is an inconsistent state
      const { error: deleteError } = await adminSupabase
        .from('workspaces')
        .delete()
        .eq('id', workspace.id)

      if (deleteError) {
        console.error('Failed to rollback workspace creation:', deleteError)
        // Log but don't fail - the workspace deletion failure is secondary
      }

      return NextResponse.json(
        {
          error: 'Failed to create initial salesperson',
          details: salespersonError.message,
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        workspace: {
          id: workspace.id,
          name: workspace.name,
          owner: workspace.owner,
        },
        salesperson: {
          id: salesperson.id,
          name: salesperson.name,
          email: salesperson.email,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Workspace creation error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
      },
      { status: 500 }
    )
  }
}

