import { createServerAdminClient } from './supabase-server'

/**
 * Ensures a workspace exists for the user
 * Creates one if it doesn't exist
 */
export const ensureWorkspaceExists = async (
  userId: string,
  userEmail: string,
  userName?: string
): Promise<string | null> => {
  if (!userId?.trim() || !userEmail?.trim()) {
    console.error('Invalid input: userId and userEmail are required')
    return null
  }

  const supabase = createServerAdminClient()

  // Check if workspace already exists
  const { data: existingWorkspace } = await supabase
    .from('workspaces')
    .select('id')
    .eq('owner', userId)
    .limit(1)
    .single()

  if (existingWorkspace?.id) {
    return existingWorkspace.id
  }

  const workspaceName = userName 
    ? `${userName}'s Workspace` 
    : userEmail 
    ? `${userEmail.split('@')[0]}'s Workspace`
    : 'My Workspace'
  
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .insert({
      name: workspaceName,
      owner: userId,
    })
    .select()
    .single()

  if (workspaceError || !workspace) {
    console.error('Failed to create workspace:', workspaceError)
    return null
  }

  // Create default salesperson (the user themselves)
  const { error: salespersonError } = await supabase
    .from('salespeople')
    .insert({
      workspace_id: workspace.id,
      name: userName || userEmail.split('@')[0] || 'Salesperson',
      email: userEmail,
    })

  if (salespersonError) {
    console.error('Failed to create default salesperson:', salespersonError)
    // Don't fail, workspace is created
  }

  return workspace.id
}

