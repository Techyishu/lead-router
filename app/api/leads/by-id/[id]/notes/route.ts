import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { getWorkspaceIdFromSession } from '@/lib/session-helpers'
import { z } from 'zod'

const createNoteSchema = z.object({
  note: z.string().min(1, 'Note cannot be empty'),
})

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

    // Get notes with user info
    const { data: notes, error: notesError } = await supabase
      .from('lead_notes')
      .select(`
        id,
        note,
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

    if (notesError) {
      console.error('Error fetching notes:', notesError)
      return NextResponse.json(
        { error: 'Failed to fetch notes' },
        { status: 500 }
      )
    }

    return NextResponse.json({ notes: notes || [] }, { status: 200 })
  } catch (error) {
    console.error('GET /api/leads/[id]/notes error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leadId } = await params
    const body = await request.json()
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Validate input
    const validationResult = createNoteSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      )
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

    // Create note
    const { data: note, error: noteError } = await supabase
      .from('lead_notes')
      .insert({
        lead_id: leadId,
        user_id: user.id,
        note: validationResult.data.note,
      })
      .select(`
        id,
        note,
        created_at,
        user_id,
        profiles:user_id (
          id,
          name,
          email
        )
      `)
      .single()

    if (noteError || !note) {
      console.error('Error creating note:', noteError)
      return NextResponse.json(
        { error: 'Failed to create note' },
        { status: 500 }
      )
    }

    // Create activity log
    await supabase.from('lead_activities').insert({
      lead_id: leadId,
      user_id: user.id,
      activity_type: 'note',
      description: `Added a note`,
      metadata: { note_id: note.id },
    })

    return NextResponse.json({ note }, { status: 201 })
  } catch (error) {
    console.error('POST /api/leads/[id]/notes error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

